# Enhanced HTTP Client

The httpClient has been enhanced with robust features while keeping it simple:

## Features

- **Production Logging**: All requests/responses/errors logged using custom logger (stored in IndexedDB)
- **Automatic Retry**: Built-in retry mechanism for all requests (2 retries by default)
- **Smart Error Handling**: Specific error handling for common HTTP status codes
- **Type Safety**: Full TypeScript support
- **Auth Ready**: Commented auth token injection (uncomment when needed)

## Basic Usage

```typescript
import { httpClient, extractData } from '@/api/httpClient'

// All requests automatically include retry logic
const response = await httpClient.get('/users')
const users = response.data

// Using the data extraction helper
const users = extractData(await httpClient.get('/users'))

// POST request with data
const newUser = await httpClient.post('/users', { name: 'John', email: 'john@example.com' })

// PUT/PATCH request
const updatedUser = await httpClient.put('/users/1', { name: 'John Updated' })

// DELETE request
await httpClient.delete('/users/1')
```

## Automatic Retry Behavior

**Every request automatically retries:**

- **Max Retries**: 2 attempts (3 total tries)
- **Retry Conditions**: Network errors or 5xx server errors
- **Delay**: Progressive delay (1s, 2s, 3s...)
- **Logging**: All retry attempts are logged

## Bypass Retry (Special Cases)

For requests that shouldn't be retried:

```typescript
// Use direct client (no retry)
const response = await httpClient.direct.post('/one-time-action', data)
```

## Custom Retry Logic

Override retry behavior for specific requests:

```typescript
import { withRetry } from '@/api/httpClient'

// Custom retry configuration
const response = await withRetry(
  () => httpClient.direct.get('/critical-data'),
  3, // maxRetries
  500, // delay in ms
  (error) => error.response?.status !== 404, // custom retry condition
)
```

## Logging Features

All HTTP activity is logged to IndexedDB with:

- **Request details**: Method, URL, data, headers
- **Response details**: Status, response size, timing
- **Error details**: Stack traces, error context
- **Retry attempts**: Failed attempts and final outcomes
- **Session tracking**: Grouped by browser session
- **Production ready**: Logs in all environments

## Error Handling

Automatic handling with detailed logging:

- **401 Unauthorized**: Warning logged (extend for auth redirect)
- **403 Forbidden**: Permissions warning
- **404 Not Found**: Resource warning
- **500 Server Error**: Error logged with retry
- **Network Errors**: Connection issues with retry

## Authentication (When Ready)

To enable authentication, uncomment in the request interceptor:

```typescript
const token = localStorage.getItem('auth_token')
if (token) {
  config.headers.Authorization = `Bearer ${token}`
}
```

## Available Methods

All standard HTTP methods with automatic retry:

- `httpClient.get(url, config?)`
- `httpClient.post(url, data?, config?)`
- `httpClient.put(url, data?, config?)`
- `httpClient.patch(url, data?, config?)`
- `httpClient.delete(url, config?)`
- `httpClient.head(url, config?)`
- `httpClient.options(url, config?)`

## Configuration

- `API_BASE_URL`: Base URL for all requests
- `API_TIMEOUT`: Request timeout in milliseconds
- Retry settings configurable in `defaultRetryConfig`
