// Browser-compatible file storage service
// For a web app, files are handled differently than in Electron

export class FileStorageService {
    // Generate a hash of the file content using Web Crypto API (browser-compatible)
    async generateFileHash(fileBuffer) {
        try {
            // Use SubtleCrypto API available in browsers
            const hashBuffer = await crypto.subtle.digest('SHA-256', fileBuffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            return hashHex;
        } catch (error) {
            console.error('Failed to generate hash:', error);
            // Fallback to a simple hash if crypto.subtle is not available
            return this.simpleHash(new Uint8Array(fileBuffer));
        }
    }

    // Simple fallback hash function
    simpleHash(buffer) {
        let hash = 0;
        for (let i = 0; i < buffer.length; i++) {
            const char = buffer[i];
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(16);
    }

    // Save file metadata (for web app, we don't actually store files locally)
    // Instead, we prepare the file for upload to the backend
    async saveFile(file) {
        try {
            const fileBuffer = await file.arrayBuffer();
            const fileHash = await this.generateFileHash(fileBuffer);
            const fileName = file.name;
            
            // For web apps, we generate a virtual path
            // The actual file will be uploaded to the backend
            const filePath = `/uploads/${fileHash.substring(0, 2)}/${fileHash.substring(2, 4)}/${fileName}`;

            return {
                fileName,
                filePath,
                fileHash,
                size: file.size,
                type: file.type,
                file: file // Keep reference to original file for upload
            };
        } catch (error) {
            console.error('Failed to process file:', error);
            throw error;
        }
    }

    // For web app, reading files means getting them from the backend
    async readFile(filePath) {
        // This would typically fetch from your backend API
        throw new Error('Reading files from storage is handled by the backend API');
    }

    // For web app, deleting files is done through the backend API
    async deleteFile(filePath) {
        // This would typically call your backend API
        throw new Error('Deleting files from storage is handled by the backend API');
    }
}

export const fileStorage = new FileStorageService();