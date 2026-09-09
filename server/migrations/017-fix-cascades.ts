import { type PostgresClient, defineMigration } from "gruber";

// TODO:
// - labels.taxonomy_id
// - event_profiles.user_id
// - event_profiles.event_id
// - connections.user_id
// - connections.target_id
// - connections.event_id

export default defineMigration<PostgresClient>({
  async up(sql) {
    await sql.execute`
      ALTER TABLE labels
        DROP CONSTRAINT labels_taxonomy_id_fkey,
        ADD CONSTRAINT labels_taxonomy_id_fkey
          FOREIGN KEY (taxonomy_id) REFERENCES taxonomies (id) ON DELETE CASCADE;
    `;

    await sql.execute`
      ALTER TABLE event_profiles
        DROP CONSTRAINT attendance_user_id_fkey,
        ADD CONSTRAINT attendance_user_id_fkey
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;
    `;
    await sql.execute`
      ALTER TABLE event_profiles
        DROP CONSTRAINT attendance_event_id_fkey,
        ADD CONSTRAINT attendance_event_id_fkey
          FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE;
    `;

    await sql.execute`
      ALTER TABLE connections
        DROP CONSTRAINT connections_user_id_fkey,
        ADD CONSTRAINT connections_user_id_fkey
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;
    `;
    await sql.execute`
      ALTER TABLE connections
        DROP CONSTRAINT connections_target_id_fkey,
        ADD CONSTRAINT connections_target_id_fkey
          FOREIGN KEY (target_id) REFERENCES users (id) ON DELETE CASCADE;
    `;
    await sql.execute`
      ALTER TABLE connections
        DROP CONSTRAINT connections_event_id_fkey,
        ADD CONSTRAINT connections_event_id_fkey
          FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE;
    `;
  },
  async down(sql) {
    // No reversal
  },
});
