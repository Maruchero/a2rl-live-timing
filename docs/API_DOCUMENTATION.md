# A2RL Live Timing API Documentation

**Base URL**: `https://ptqtimingapi-a2rl-dev.paceteq.net`  
**Authentication**: Basic Auth (`Username: a2rl_02`, `Password: [REDACTED/PROVIDED]`)  
**Headers**: `Accept: application/json`

---

## 1. Get Current Session Info
**Endpoint**: `/live/session-info`  
**Method**: `GET`  
**Description**: Returns the ID of the current live session.

**Response Example**:
```json
{
  "sid": 2342
}
```

---

## 2. Get Participants
**Endpoint**: `/live/participants/{sid}`  
**Method**: `GET`  
**Description**: Retrieves the list of participants (teams/drivers) for the specified session ID (`sid`).

**Response Example**:
```json
{
  "data": [
    {
      "tla": "SPA",
      "name": "SPARKZ",
      "carNumber": "3",
      "team": "Kinetiz",
      "class": null,
      "drivers": [
        {
          "name": "SPARKZ",
          "license": ""
        }
      ]
    }
  ]
}
```
**Key Fields**:
- `tla`: Team/car three-letter acronym.
- `name`: Participant name.
- `carNumber`: The assigned car number.
- `team`: Team name.
- `drivers`: Array of driver details for this car.

---

## 3. Get Laps Data
**Endpoint**: `/live/laps/{sid}`  
**Method**: `GET`  
**Description**: Retrieves lap-by-lap timing and sector info for each car.

**Response Example**:
```json
{
  "data": [
    {
      "carNumber": "33",
      "driverName": "HAILEY",
      "timestamp": "2026-07-26T14:32:28.767+02:00",
      "lapNumber": 1,
      "time": 148.767,
      "isInLap": false,
      "isOutLap": true,
      "isFlyingLap": false,
      "isBestPersonal": false,
      "isBestOverall": false,
      "isDisallowed": false,
      "sectors": [
        {
          "timestamp": "2026-07-26T14:30:47.575+02:00",
          "sectorNumber": 1,
          "time": 47.575,
          "speed": null,
          "isBestPersonal": false,
          "isBestOverall": false,
          "isDisallowed": false
        }
      ]
    }
  ]
}
```
**Key Fields**:
- `time`: Total lap time in seconds.
- `isOutLap` / `isInLap` / `isFlyingLap`: Flags indicating the status of the lap.
- `isBestPersonal` / `isBestOverall`: Flags for fastest times.
- `sectors`: Array containing time, speed, and best time flags for each sector.

---

## 4. Get Grid Info
**Endpoint**: `/live/grid/{sid}`  
**Method**: `GET`  
**Description**: Retrieves the starting grid layout. In our current tests, this returned an empty data array, but it should contain grid position details.

**Response Example**:
```json
{
  "data": []
}
```

---

## 5. Get Gaps Info
**Endpoint**: `/live/gaps/{sid}`  
**Method**: `GET`  
**Description**: *Currently returns HTTP 403 Forbidden for the `a2rl_02` user account.*  
This endpoint is meant to retrieve gaps (time distance) between cars, but requires different access privileges.

---

## 6. API Discovery & Missing Metadata

Extensive automated scanning was performed to discover endpoints that might return human-readable session metadata (e.g., track name, date, location). 

**The following endpoints were brute-forced and all returned `404 Not Found`**:
- `/live/sessions`, `/live/sessions/{sid}`, `/live/session`, `/live/session/{sid}`
- `/live/event`, `/live/events`, `/live/event/{sid}`
- `/live/info`, `/live/info/{sid}`
- `/live/schedule`, `/live/track`, `/live/track/{sid}`, `/live/config`
- `/v1/sessions`

**Documentation Endpoints (also returning `404 Not Found`)**:
- `/openapi.json`, `/swagger.json`, `/api-docs`, `/docs`, `/redoc`
- `/swagger-ui.html`, `/swagger-ui/index.html`

**Conclusion**: This specific API server (`ptqtimingapi-a2rl-dev`) appears to be a stripped-down telemetry stream interface. It only returns raw data arrays linked to a numeric `sid`. Any relational metadata describing what these sessions actually are is likely hosted on a separate external API (such as an overarching A2RL scheduling service).
