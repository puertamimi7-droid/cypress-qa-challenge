---
name: "GET /v1/qa/test2 returns 500 Internal Server Error"
about: Create a report to help us improve
title: 'Endpoint /v1/qa/test2 fails with 500 Internal Server Error (SYS-ERR)'
labels: 'bug, backend, api'
assignees: ''

---

### Environment
URL: https://echo-serv.tbxnet.com/v1/qa/test2
Stage: QA

<link to screenshot or video>

### Logs
<paste console logs here>

### Network Requests
Request: GET https://echo-serv.tbxnet.com/v1/qa/test2
Status Code: 500 Internal Server Error
Response Body:
{"code":"SYS-ERR","message":"An Error","details":"SYSTEM_ERROR","status":500}

### Browser Metadata
| Field      | Value                   |
|------------|-------------------------|
| Browser    | Chrome                  |
| Version    | 150.0.7871.187 (64-bit) |
| Dimensions | 400 x 578 px            |
| ...        | ...                     |

### Device Metadata
| Field      | Value                      |
|------------|----------------------------|
| Device     | Lenovo (Windows 11, 25H2)  |
| Dimensions | 400 x 578 px               |
| ...        | ...                        |

### User Data
| Field      | Value                                                          |
|------------|-------------------------------------------------------------------|
| Id         | N/A - the application does not expose a session/user identifier  |
| Local Time | Wed Aug 26 2026 20:30:00 GMT-0500 (Colombia Standard Time)         |
| ...        | ...                                                                |

### Custom Data
| Field         | Value         |
|---------------|---------------|
| Error code    | SYS-ERR       |
| Error details | SYSTEM_ERROR  |
| Comparison    | Sibling endpoint /v1/qa/test1 returns 200 OK, which rules out a general server outage and isolates the failure to /v1/qa/test2 specifically |
