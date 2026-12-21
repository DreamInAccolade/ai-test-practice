# API coverage checklist (one table per operation)

| Area           | Case                                                     | Expected              |
| -------------- | -------------------------------------------------------- | --------------------- |
| Success        | valid request, all fields                                | 200 / 201 / 204       |
| Success        | valid request, optional fields left out                  | 200 / 201             |
| Contract       | answer matches the schema                                | no schema error       |
| Validation     | each required field missing                              | 400 + field + message |
| Validation     | each limit: at the limit (accepted), just over (refused) | 201 / 400             |
| Validation     | wrong type, malformed value                              | 400                   |
| Business rule  | each rule in the requirement (state, uniqueness, dates)  | 400 / 409             |
| Not found      | unknown id                                               | 404                   |
| Authentication | no token, forged token                                   | 401                   |
| Authorization  | each role: allowed and refused                           | 2xx / 403             |
| Tenant         | id of another company on read, update, delete            | 404                   |
| Side effects   | after every refusal, the data is unchanged               | GET shows old values  |
| Lists          | paging does not overlap, filters, sort, size cap         | exact sets            |
