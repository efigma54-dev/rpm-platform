// Data backup and recovery utilities
export interface BackupConfig {
  autoBackup: boolean;
  backupInterval: number; // in minutes
  maxBackups: number;
  compressionEnabled: boolean;
  encryptionEnabled: boolean;
  backupLocation: 'local' | 'cloud' | 'both';
}

export interface BackupMetadata {
  id: string;
  timestamp: string;
  size: number;
  compressed: boolean;
  encrypted: boolean;
  checksum: string;
  version: string;
  dataTypes: string[];
}

export interface RecoveryResult {
  success: boolean;
  dataRestored: string[];
  errors: string[];
  metadata: BackupMetadata;
}

export class BackupManager {
  private static instance: BackupManager;
  private config: BackupConfig;
  private backupTimer: NodeJS.Timeout | null = null;

  static getInstance(): BackupManager {
    if (!BackupManager.instance) {
      BackupManager.instance = new BackupManager();
    }
    return BackupManager.instance;
  }

  constructor() {
    this.config = {
      autoBackup: true,
      backupInterval: 60, // 1 hour
      maxBackups: 10,
      compressionEnabled: true,
      encryptionEnabled: true,
      backupLocation: 'both',
    };
  }

  // Initialize backup system
  initialize(config?: Partial<BackupConfig>): void {
    if (config) {
      this.config = { ...this.config, ...config };
    }

    if (this.config.autoBackup) {
      this.startAutoBackup();
    }

    console.log('📦 Backup system initialized');
    console.log(`Auto backup: ${this.config.autoBackup ? 'enabled' : 'disabled'}`);
    console.log(`Backup interval: ${this.config.backupInterval} minutes`);
  }

  // Start automatic backup
  private startAutoBackup(): void {
    if (this.backupTimer) {
      clearInterval(this.backupTimer);
    }

    this.backupTimer = setInterval(() => {
      this.performBackup();
    }, this.config.backupInterval * 60 * 1000);

    console.log('🔄 Auto backup started');
  }

  // Stop automatic backup
  stopAutoBackup(): void {
    if (this.backupTimer) {
      clearInterval(this.backupTimer);
      this.backupTimer = null;
      console.log('⏸️ Auto backup stopped');
    }
  }

  // Perform manual backup
  async performBackup(dataTypes?: string[]): Promise<BackupMetadata> {
    console.log('📦 Starting backup process...');

    try {
      const timestamp = new Date().toISOString();
      const backupId = `backup_${Date.now()}`;

      // Collect data to backup
      const data = await this.collectBackupData(dataTypes);

      // Create backup metadata
      const metadata: BackupMetadata = {
        id: backupId,
        timestamp,
        size: 0, // Will be calculated after compression
        compressed: this.config.compressionEnabled,
        encrypted: this.config.encryptionEnabled,
        version: '1.0.0',
        dataTypes: dataTypes || ['all'],
        checksum: '', // Will be calculated after processing
      };

      // Process backup data
      let processedData = JSON.stringify(data);

      // Compress data if enabled
      if (this.config.compressionEnabled) {
        processedData = await this.compressData(processedData);
      }

      // Encrypt data if enabled
      if (this.config.encryptionEnabled) {
        processedData = await this.encryptData(processedData);
      }

      // Calculate final size
      metadata.size = processedData.length;
      metadata.checksum = await this.calculateChecksum(processedData);

      // Store backup
      await this.storeBackup(backupId, processedData, metadata);

      // Clean up old backups
      await this.cleanupOldBackups();

      console.log(`✅ Backup completed: ${backupId}`);
      console.log(`Size: ${(metadata.size / 1024).toFixed(2)} KB`);
      console.log(`Data types: ${metadata.dataTypes.join(', ')}`);

      return metadata;
    } catch (error) {
      console.error('❌ Backup failed:', error);
      throw error;
    }
  }

  // Collect data for backup
  private async collectBackupData(dataTypes?: string[]): Promise<any> {
    const data: any = {};

    // Backup user preferences
    if (!dataTypes || dataTypes.includes('preferences')) {
      try {
        const preferences = localStorage.getItem('userPreferences');
        if (preferences) {
          data.preferences = JSON.parse(preferences);
        }
      } catch (error) {
        console.warn('Failed to backup preferences:', error);
      }
    }

    // Backup application state
    if (!dataTypes || dataTypes.includes('state')) {
      try {
        const appState = localStorage.getItem('appState');
        if (appState) {
          data.state = JSON.parse(appState);
        }
      } catch (error) {
        console.warn('Failed to backup app state:', error);
      }
    }

    // Backup user data (if available)
    if (!dataTypes || dataTypes.includes('userData')) {
      try {
        const userData = localStorage.getItem('userData');
        if (userData) {
          data.userData = JSON.parse(userData);
        }
      } catch (error) {
        console.warn('Failed to backup user data:', error);
      }
    }

    // Backup cache data
    if (!dataTypes || dataTypes.includes('cache')) {
      try {
        const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
        data.cache = {};
        cacheKeys.forEach(key => {
          try {
            data.cache[key] = localStorage.getItem(key);
          } catch (error) {
            console.warn(`Failed to backup cache item ${key}:`, error);
          }
        });
      } catch (error) {
        console.warn('Failed to backup cache:', error);
      }
    }

    return data;
  }

  // Compress data using simple compression
  private async compressData(data: string): Promise<string> {
    // Simple compression using LZ-string (would need to be imported)
    // For now, return original data (placeholder)
    return data;
  }

  // Encrypt data
  private async encryptData(data: string): Promise<string> {
    // Simple encryption using Web Crypto API
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);

      // Generate encryption key (in production, use proper key management)
      const key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );

      // Encrypt data
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encryptedData = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        dataBuffer
      );

      // Combine IV and encrypted data
      const combined = new Uint8Array(iv.length + encryptedData.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encryptedData), iv.length);

      return btoa(String.fromCharCode(...combined));
    } catch (error) {
      console.warn('Encryption failed, using original data:', error);
      return data;
    }
  }

  // Calculate checksum
  private async calculateChecksum(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Store backup
  private async storeBackup(id: string, data: string, metadata: BackupMetadata): Promise<void> {
    // Store in localStorage
    if (this.config.backupLocation === 'local' || this.config.backupLocation === 'both') {
      try {
        localStorage.setItem(`backup_${id}`, data);
        localStorage.setItem(`backup_${id}_metadata`, JSON.stringify(metadata));
      } catch (error) {
        console.error('Failed to store backup locally:', error);
        throw error;
      }
    }

    // Store in cloud (would need actual cloud storage implementation)
    if (this.config.backupLocation === 'cloud' || this.config.backupLocation === 'both') {
      try {
        await this.storeBackupInCloud(id, data, metadata);
      } catch (error) {
        console.warn('Failed to store backup in cloud:', error);
      }
    }
  }

  // Store backup in cloud (placeholder)
  private async storeBackupInCloud(id: string, data: string, metadata: BackupMetadata): Promise<void> {
    // This would integrate with cloud storage service (AWS S3, Google Cloud, etc.)
    console.log(`Cloud backup storage not implemented for ${id}`);
  }

  // Clean up old backups
  private async cleanupOldBackups(): Promise<void> {
    try {
      const backupKeys = Object.keys(localStorage).filter(key => key.startsWith('backup_') && !key.includes('_metadata'));

      if (backupKeys.length > this.config.maxBackups) {
        // Sort by timestamp (extracted from key or metadata)
        const backupsWithMetadata: Array<{ key: string; timestamp: string }> = [];

        for (const key of backupKeys) {
          try {
            const metadataKey = `${key}_metadata`;
            const metadataStr = localStorage.getItem(metadataKey);
            if (metadataStr) {
              const metadata = JSON.parse(metadataStr);
              backupsWithMetadata.push({ key, timestamp: metadata.timestamp });
            }
          } catch (error) {
            // If metadata is missing, use key timestamp
            const timestamp = key.split('_')[1];
            backupsWithMetadata.push({ key, timestamp });
          }
        }

        // Sort by timestamp (oldest first)
        backupsWithMetadata.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

        // Remove oldest backups
        const toRemove = backupsWithMetadata.slice(0, backupsWithMetadata.length - this.config.maxBackups);

        for (const backup of toRemove) {
          localStorage.removeItem(backup.key);
          localStorage.removeItem(`${backup.key}_metadata`);
          console.log(`🗑️ Removed old backup: ${backup.key}`);
        }
      }
    } catch (error) {
      console.error('Failed to cleanup old backups:', error);
    }
  }

  // Restore from backup
  async restoreFromBackup(backupId: string): Promise<RecoveryResult> {
    console.log(`🔄 Starting restore from backup: ${backupId}`);

    try {
      // Get backup data
      const backupData = await this.getBackupData(backupId);
      const backupMetadata = await this.getBackupMetadata(backupId);

      if (!backupData || !backupMetadata) {
        throw new Error('Backup not found');
      }

      // Verify checksum
      const currentChecksum = await this.calculateChecksum(backupData);
      if (currentChecksum !== backupMetadata.checksum) {
        throw new Error('Backup checksum verification failed');
      }

      // Decrypt data if encrypted
      let processedData = backupData;
      if (backupMetadata.encrypted) {
        processedData = await this.decryptData(processedData);
      }

      // Decompress data if compressed
      if (backupMetadata.compressed) {
        processedData = await this.decompressData(processedData);
      }

      // Parse and restore data
      const data = JSON.parse(processedData);
      const restoredDataTypes: string[] = [];

      // Restore preferences
      if (data.preferences) {
        try {
          localStorage.setItem('userPreferences', JSON.stringify(data.preferences));
          restoredDataTypes.push('preferences');
        } catch (error) {
          console.error('Failed to restore preferences:', error);
        }
      }

      // Restore application state
      if (data.state) {
        try {
          localStorage.setItem('appState', JSON.stringify(data.state));
          restoredDataTypes.push('state');
        } catch (error) {
          console.error('Failed to restore app state:', error);
        }
      }

      // Restore user data
      if (data.userData) {
        try {
          localStorage.setItem('userData', JSON.stringify(data.userData));
          restoredDataTypes.push('userData');
        } catch (error) {
          console.error('Failed to restore user data:', error);
        }
      }

      // Restore cache
      if (data.cache) {
        try {
          Object.entries(data.cache).forEach(([key, value]) => {
            if (typeof value === 'string') {
              localStorage.setItem(key, value);
            }
          });
          restoredDataTypes.push('cache');
        } catch (error) {
          console.error('Failed to restore cache:', error);
        }
      }

      console.log(`✅ Restore completed successfully`);
      console.log(`Restored data types: ${restoredDataTypes.join(', ')}`);

      return {
        success: true,
        dataRestored: restoredDataTypes,
        errors: [],
        metadata: backupMetadata,
      };
    } catch (error) {
      console.error('❌ Restore failed:', error);
      return {
        success: false,
        dataRestored: [],
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        metadata: {} as BackupMetadata,
      };
    }
  }

  // Get backup data
  private async getBackupData(backupId: string): Promise<string | null> {
    try {
      // Try localStorage first
      const localData = localStorage.getItem(`backup_${backupId}`);
      if (localData) {
        return localData;
      }

      // Try cloud storage
      const cloudData = await this.getBackupFromCloud(backupId);
      return cloudData;
    } catch (error) {
      console.error('Failed to get backup data:', error);
      return null;
    }
  }

  // Get backup metadata
  private async getBackupMetadata(backupId: string): Promise<BackupMetadata | null> {
    try {
      // Try localStorage first
      const localMetadata = localStorage.getItem(`backup_${backupId}_metadata`);
      if (localMetadata) {
        return JSON.parse(localMetadata);
      }

      // Try cloud storage
      const cloudMetadata = await this.getBackupMetadataFromCloud(backupId);
      return cloudMetadata;
    } catch (error) {
      console.error('Failed to get backup metadata:', error);
      return null;
    }
  }

  // Get backup from cloud (placeholder)
  private async getBackupFromCloud(backupId: string): Promise<string | null> {
    console.log(`Cloud backup retrieval not implemented for ${backupId}`);
    return null;
  }

  // Get backup metadata from cloud (placeholder)
  private async getBackupMetadataFromCloud(backupId: string): Promise<BackupMetadata | null> {
    console.log(`Cloud backup metadata retrieval not implemented for ${backupId}`);
    return null;
  }

  // Decrypt data
  private async decryptData(encryptedData: string): Promise<string> {
    try {
      const combined = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
      const iv = combined.slice(0, 12);
      const data = combined.slice(12);

      // This would need the same key used for encryption
      // For now, return original data (placeholder)
      return encryptedData;
    } catch (error) {
      console.warn('Decryption failed, returning original data:', error);
      return encryptedData;
    }
  }

  // Decompress data
  private async decompressData(data: string): Promise<string> {
    // Simple decompression (would need actual implementation)
    return data;
  }

  // List available backups
  listBackups(): BackupMetadata[] {
    const backups: BackupMetadata[] = [];

    try {
      const backupKeys = Object.keys(localStorage).filter(key => key.includes('_metadata'));

      backupKeys.forEach(key => {
        try {
          const metadataStr = localStorage.getItem(key);
          if (metadataStr) {
            const metadata = JSON.parse(metadataStr);
            backups.push(metadata);
          }
        } catch (error) {
          console.warn(`Failed to parse backup metadata for ${key}:`, error);
        }
      });

      // Sort by timestamp (newest first)
      backups.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    } catch (error) {
      console.error('Failed to list backups:', error);
    }

    return backups;
  }

  // Delete backup
  async deleteBackup(backupId: string): Promise<boolean> {
    try {
      localStorage.removeItem(`backup_${backupId}`);
      localStorage.removeItem(`backup_${backupId}_metadata`);

      // Also delete from cloud if applicable
      await this.deleteBackupFromCloud(backupId);

      console.log(`🗑️ Backup deleted: ${backupId}`);
      return true;
    } catch (error) {
      console.error('Failed to delete backup:', error);
      return false;
    }
  }

  // Delete backup from cloud (placeholder)
  private async deleteBackupFromCloud(backupId: string): Promise<void> {
    console.log(`Cloud backup deletion not implemented for ${backupId}`);
  }

  // Get backup statistics
  getBackupStats(): {
    totalBackups: number;
    totalSize: number;
    oldestBackup: string | null;
    newestBackup: string | null;
    averageSize: number;
  } {
    const backups = this.listBackups();

    const totalBackups = backups.length;
    const totalSize = backups.reduce((sum, backup) => sum + backup.size, 0);
    const averageSize = totalBackups > 0 ? totalSize / totalBackups : 0;

    const sortedBackups = [...backups].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const oldestBackup = sortedBackups.length > 0 ? sortedBackups[0].timestamp : null;
    const newestBackup = sortedBackups.length > 0 ? sortedBackups[sortedBackups.length - 1].timestamp : null;

    return {
      totalBackups,
      totalSize,
      oldestBackup,
      newestBackup,
      averageSize,
    };
  }

  // Export backup settings
  exportSettings(): BackupConfig {
    return { ...this.config };
  }

  // Update backup settings
  updateSettings(newConfig: Partial<BackupConfig>): void {
    this.config = { ...this.config, ...newConfig };

    // Restart auto backup if settings changed
    if (this.config.autoBackup && !this.backupTimer) {
      this.startAutoBackup();
    } else if (!this.config.autoBackup && this.backupTimer) {
      this.stopAutoBackup();
    }

    console.log('📦 Backup settings updated');
  }
}

// Initialize backup manager
export const initializeBackupManager = (config?: Partial<BackupConfig>): BackupManager => {
  const manager = BackupManager.getInstance();
  manager.initialize(config);
  return manager;
};

// Emergency backup function
export const createEmergencyBackup = async (): Promise<BackupMetadata | null> => {
  try {
    console.log('🚨 Creating emergency backup...');
    const manager = BackupManager.getInstance();
    const backup = await manager.performBackup();
    console.log('✅ Emergency backup created successfully');
    return backup;
  } catch (error) {
    console.error('❌ Emergency backup failed:', error);
    return null;
  }
};
