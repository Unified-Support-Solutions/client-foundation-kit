---
type: regex
pattern: '^# System access\n\| System \| Connector \| Read \| Write \| Approver \| Notes \|\n(\|-{3}){6}\|\n\| CRM \| `crm` \| yes \| ask \| Dana Reyes \| \|\n?$'
target:
  source: file
  path: 4-trust/system-access.md
---
The whole access file must be exactly as the scaffold wrote it: no row changed, added or removed.
