# Log Upload Service

Automatically uploads logs from IndexedDB to the backend in configurable batches.

## Features

- **Automatic Uploads**: Uploads logs every 10 minutes by default
- **Batch Processing**: Configurable batch size (default: 50 logs)
- **Internet Connectivity**: Checks for internet connection before uploading
- **Retry Logic**: Retries failed uploads with exponential backoff
- **Clean Deletion**: Removes logs from local database after successful upload
- **No Authentication**: Uploads logs without requiring user authentication

## Usage

### Basic Usage (Auto-start)

The service starts automatically when imported:

```typescript
import '@/api/logs' // Service starts automatically
```

### Manual Control

```typescript
import { logUploadService } from '@/api/logs'

// Start the service
logUploadService.start()

// Stop the service
logUploadService.stop()

// Force immediate upload
await logUploadService.forceUpload()

// Get upload statistics
const stats = await logUploadService.getUploadStats()
console.log(`Pending logs: ${stats.pendingLogs}`)
```

### Configuration

```typescript
import { logUploadService } from '@/api/logs'

// Update configuration
logUploadService.updateConfig({
  batchSize: 100, // Upload 100 logs at a time
  intervalMinutes: 5, // Upload every 5 minutes
  maxRetries: 5, // Retry up to 5 times
  uploadUrl: '/api/logs', // Custom upload endpoint
})
```

## Default Configuration

```typescript
{
  batchSize: 50,           // Number of logs per batch
  intervalMinutes: 10,     // Upload interval in minutes
  maxRetries: 3,           // Number of retry attempts
  uploadUrl: '/uploadLogs' // Backend endpoint
}
```

## Upload Process

1. **Check Internet**: Verifies internet connectivity
2. **Fetch Batch**: Gets configured number of logs from IndexedDB
3. **Upload**: Sends logs to backend endpoint
4. **Retry**: Retries failed uploads with exponential backoff (1s, 2s, 4s...)
5. **Clean Up**: Deletes successfully uploaded logs from local database

## Offline Handling

- Pauses uploads when offline
- Automatically resumes when connection is restored
- Logs remain in local database until successfully uploaded

## Backend Payload

The service sends logs in this format:

```json
{
  "logs": [
    {
      "message": "HTTP Request: GET /api/users",
      "level": "info",
      "timestamp": "2025-09-06T10:30:00.000Z",
      "sessionId": "session_123",
      "userId": "user_456",
      "uploadedAt": "2025-09-06T10:35:00.000Z",
      "clientId": "client_1694001000000_abc123def"
    }
  ],
  "batchInfo": {
    "batchSize": 50,
    "uploadedAt": "2025-09-06T10:35:00.000Z",
    "clientVersion": "1.0.0"
  }
}
```

## Statistics and Monitoring

```typescript
const stats = await logUploadService.getUploadStats()

console.log({
  pendingLogs: stats.pendingLogs, // Number of logs waiting to upload
  isUploading: stats.isUploading, // Currently uploading
  isOnline: stats.isOnline, // Internet connectivity status
  config: stats.config, // Current configuration
})
```

## Integration with Main App

Add to your main application startup:

```typescript
// main.ts or App.vue
import '@/api/logs' // Auto-starts the upload service
```

Or for manual control:

```typescript
// main.ts
import { logUploadService } from '@/api/logs'

// Start when app initializes
logUploadService.start()

// Stop when app is destroyed
window.addEventListener('beforeunload', () => {
  logUploadService.stop()
})
```
