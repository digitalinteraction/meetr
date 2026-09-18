import {
  getOrInsert,
  HTTPError,
  loader,
  Postgres,
  Structure,
  type PostgresClient,
} from "gruber";
import {
  EventProfiles,
  Events,
  Labels,
  Taxonomies,
  type EventProfileRecord,
  type EventRecord,
  type LabelRecord,
  type TaxonomyRecord,
} from "../database.ts";
import { assertInteger, useDatabase } from "../lib/mod.ts";

export interface EventWithProfile {
  event: EventRecord;
  profile: EventProfileRecord;
}

export interface TaxonomyWithLabels {
  taxonomy: TaxonomyRecord;
  labels: LabelRecord[];
}

export class EventsRepo {
  static use = loader(() => new EventsRepo(useDatabase()));

  sql;
  constructor(sql: PostgresClient) {
    this.sql = sql;
  }

  getEventWithSlug(slug: string): Promise<EventRecord | null> {
    return Events.select().where` slug = ${slug} `.run(this.sql).first();
  }

  async assertEvent(id: number | string): Promise<EventRecord> {
    const value = await Events.select().where` id = ${assertInteger(id)} `
      .run(this.sql)
      .first();
    if (!value) throw HTTPError.notFound();
    return value;
  }

  listAttendees(id: number): Promise<EventProfileRecord[]> {
    return EventProfiles.select().where` event_id = ${id}`.run(this.sql);
  }

  async listEventAndProfiles(userId: number): Promise<EventWithProfile[]> {
    const profiles = await EventProfiles.select()
      .where` user_id = ${userId} `.run(this.sql);

    const lookup = new Map(profiles.map((r) => [r.event_id, r]));

    const events = await Events.select()
      .where` id IN ${Postgres.escape(profiles.map((r) => r.event_id))} `.run(
      this.sql,
    );

    return events.map((event) => ({
      event,
      profile: lookup.get(event.id)!,
    }));
  }

  getProfile(
    eventId: number,
    userId: number,
  ): Promise<EventProfileRecord | null> {
    return EventProfiles.select()
      .where` event_id = ${eventId} AND user_id = ${userId} `
      .run(this.sql)
      .first();
  }

  updateProfile(profileId: number, patch: Partial<EventProfileRecord>) {
    return EventProfiles.update().where` id = ${profileId} `
      .set(patch)
      .returning(EventProfiles.columnNames)
      .run(this.sql);
  }

  createProfile(
    eventId: number,
    userId: number,
    init: Partial<EventProfileRecord>,
  ) {
    return EventProfiles.insert()
      .values({
        ...init,
        event_id: eventId,
        user_id: userId,
      })
      .returning(EventProfiles.columnNames)
      .run(this.sql)
      .first();
  }

  async deleteProfile(eventId: number, userId: number) {
    await EventProfiles.delete()
      .where` event_id = ${eventId} AND user_id = ${userId} `.run(this.sql);
  }

  async getEventTaxonomies(event: EventRecord) {
    const ids = new Set(
      event.questions
        .filter((q) => q.type === "label")
        .map((q) => q.taxonomy_id),
    );
    return this.getTaxonomies(Array.from(ids));
  }

  async getTaxonomies(ids: number[]): Promise<TaxonomyWithLabels[]> {
    const taxonomies = await Taxonomies.select()
      .where`id IN ${Postgres.escape(ids)}`.run(this.sql);

    const labels = await Labels.select()
      .where` taxonomy_id IN ${Postgres.escape(taxonomies.map((r) => r.id))} `.run(
      this.sql,
    );

    const lookup = new Map<number, LabelRecord[]>();

    for (const label of labels) {
      getOrInsert(lookup, label.taxonomy_id, []).push(label);
    }

    return taxonomies.map((taxonomy) => ({
      taxonomy,
      labels: lookup.get(taxonomy.id) ?? [],
    }));
  }
}

export function getEventQuestionStructure(
  event: EventRecord,
  taxonomies: TaxonomyWithLabels[],
) {
  const options: Record<string, Structure<any>> = {};

  const lookup = new Map(taxonomies.map((t) => [t.taxonomy.id, t.labels]));

  for (const question of event.questions) {
    if (question.type === "string") {
      options[question.id] = Structure.string();
    }
    if (question.type === "label") {
      const labels = lookup.get(question.taxonomy_id);
      if (!labels) continue;
      options[question.id] = Structure.array(
        Structure.union(labels.map((l) => Structure.literal(l.id))),
      );
    }
  }
  return Structure.object(options);
}
