# File Upload Debugging Guide

## Issue: Field validation error for 'OriginalFileName'

The backend is not receiving the `fileName` field properly in the FormData.

## Changes Made

### 1. Frontend API Service (`services/api.js`)
- ✅ Added explicit file handling in FormData
- ✅ Convert all values to strings
- ✅ Added console logging to debug what's being sent
- ✅ Added proper Content-Type header

### 2. Upload Component (`components/UploadDocument.jsx`)
- ✅ Ensure description and tags are not undefined (use empty string)
- ✅ Convert sizeBytes to string explicitly
- ✅ Added detailed console logging
- ✅ Better error logging

### 3. Backend Handler (`backend/internal/handlers/document.go`)
- ✅ Changed SizeBytes from int64 to string in struct
- ✅ Added strconv.ParseInt to convert string to int64
- ✅ Added error handling for invalid size

## Testing Steps

1. **Open Browser Console** (F12 or Cmd+Option+I)
2. **Go to Upload Page** (http://localhost:5173/upload)
3. **Upload a PDF file**
4. **Check Console Output** - You should see:
   ```
   Upload data: { ... }
   Uploading with fields:
   file: File: yourfile.pdf
   title: ...
   description: ...
   visibility: ...
   tags: ...
   fileName: ...
   filePath: ...
   fileHash: ...
   mimeType: ...
   sizeBytes: ...
   ```

## Expected FormData Fields

The backend expects these fields (all required except description and tags):

| Field Name | Type | Required | Example |
|------------|------|----------|---------|
| file | File | No | (actual file) |
| title | string | Yes | "My Document" |
| description | string | No | "This is a description" |
| visibility | string | Yes | "public" or "private" |
| tags | string | No | "math, physics" |
| fileName | string | Yes | "document.pdf" |
| filePath | string | Yes | "/uploads/ab/cd/document.pdf" |
| fileHash | string | Yes | "abc123..." |
| mimeType | string | Yes | "application/pdf" |
| sizeBytes | string | Yes | "1234567" |

## Common Issues & Solutions

### Issue 1: fileName is undefined
**Cause**: fileMetadata.fileName is not set
**Solution**: Check fileStorage.saveFile() returns correct fileName

### Issue 2: FormData not sending fields
**Cause**: Values are undefined/null
**Solution**: Set default values (empty strings) for optional fields

### Issue 3: Backend receives empty FormData
**Cause**: Content-Type header issue
**Solution**: Let browser set Content-Type automatically (removed manual header)

## Debug Backend

If the issue persists, check the backend logs for what it's receiving:

```go
// Add this to document.go HandleUploadDocument before ShouldBind
c.Request.ParseMultipartForm(32 << 20)
fmt.Printf("Form data received: %+v\n", c.Request.MultipartForm.Value)
```

## Next Steps

1. Try uploading a file
2. Check browser console for the logged data
3. Check backend terminal for any errors
4. If fileName is not in the logged data, the issue is in fileStorage.saveFile()
5. If fileName is in the logged data but backend doesn't receive it, it's a FormData issue
