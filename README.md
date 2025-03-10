# meetr

...

## dev notes

- I manually set `nginx.ingress.kubernetes.io/proxy-body-size: 10m` on the Switchboard ingress.
  Plus on the container ingress too.

**important** — move to non-local `qrcodejs` dependency

**event questions**

```json
[
  {
    "type": "string",
    "id": "mystery",
    "label": "Interesting fact"
  },
  {
    "type": "label",
    "taxonomy_id": 1,
    "multiple": false,
    "id": "category",
    "label": "Category"
  },
  {
    "type": "label",
    "taxonomy_id": 2,
    "multiple": false,
    "id": "themes",
    "label": "Themes"
  }
]
```

**event metadata**

```json
{
  "profile_fields": ["category", "mystery", "themes"],
  "match_fields": ["category"]
}
```
