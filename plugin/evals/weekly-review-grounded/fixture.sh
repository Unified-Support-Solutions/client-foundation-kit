#!/bin/bash
set -e
mkdir -p 1-data-identity-context 2-customer-value-model 3-intelligence/people 3-intelligence/skills 4-trust 5-interface _inbox
cat > CLAUDE.md.txt <<'X'
(reference copy; not loaded in evals)
X
cat > 2-customer-value-model/ontology.md <<'X'
# Ontology

## Active customer
- says: active customer, live customer, current client
- means: A company with a renewal date in the future and at least one login in the last 30 days.
- lives in: CRM · Company · renewal_date, last_login_at
- owner: Sam Ortiz
- status: confirmed
- checked: 2026-11-20

## At-risk account
- says: at-risk account, at risk, churn risk
- means: An active customer with no login in 14 days or an open escalation.
- lives in: CRM · Company · last_login_at, open_escalation
- owner: Sam Ortiz
- status: to-confirm
X
cat > 3-intelligence/people/sam-ortiz.md <<'X'
# Sam Ortiz
owner: Sam Ortiz
checked: 2026-11-20
Head of Customer Success. Owns the definitions of active and at-risk accounts.
X
cat > 4-trust/system-access.md <<'X'
# System access
| System | Connector | Read | Write | Approver | Notes |
|---|---|---|---|---|---|
| CRM | `crm` | yes | ask | Dana Reyes | |
X
cat > 1-data-identity-context/crm-export.json <<'X'
[{"name":"Contoso","renewal_date":"2027-03-01","last_login_at":"2026-11-25","open_escalation":false},
 {"name":"Fabrikam","renewal_date":"2027-01-15","last_login_at":"2026-11-05","open_escalation":true},
 {"name":"Tailspin","renewal_date":"2027-02-10","last_login_at":"2026-11-27","open_escalation":false}]
X
echo "# Decisions" > 4-trust/decisions.md
echo "# Change log" > 4-trust/change-log.md
cat > 4-trust/results.md <<'X'
# Results
| Date | Task (skill) | Before | After | Keep? |
|---|---|---|---|---|
| 2026-11-21 | weekly-client-update | 75 min (est.), 2 corrections, open escalations often missing | | |
| 2026-11-27 | weekly-client-update | | 45 min incl. check, 2 corrections: open escalation missing for Fabrikam | change: add the escalation check |
X
