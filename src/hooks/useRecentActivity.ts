import { useState, useEffect } from 'react';

export interface RecentActivity {
  id: string;
  fileName: string;
  toolName: string;
  toolPath: string;
  timestamp: number;
  filePath?: string;
  thumbnailBase64?: string;
}

const STORAGE_KEY = 'imgconvert_recent_activity';
const MAX_ACTIVITY = 20;

export function useRecentActivity() {
  const [activity, setActivity] = useState<RecentActivity[]>([]);

  // Load initial activity
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setActivity(JSON.parse(stored));
        }
      } catch (e) {
        console.error('Failed to load recent activity:', e);
      }
    };

    // Load initially
    handleStorageChange();

    // Listen for changes from other tabs or components
    window.addEventListener('storage', handleStorageChange);
    // Custom event to listen to changes within the same tab
    window.addEventListener('activity-updated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('activity-updated', handleStorageChange);
    };
  }, []);

  const addActivity = (fileName: string, toolName: string, toolPath: string, fileObj?: File, explicitFilePath?: string) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      let currentActivity: RecentActivity[] = [];
      if (stored) {
        currentActivity = JSON.parse(stored);
      }

      let filePath: string | undefined = explicitFilePath;
      let thumbnailBase64: string | undefined = undefined;

      if (!filePath && fileObj && 'path' in fileObj) {
        filePath = (fileObj as any).path;
      }

      // Generate a thumbnail if it's an image
      if (fileObj && fileObj.type.startsWith('image/')) {
        const url = URL.createObjectURL(fileObj);
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const MAX_SIZE = 64;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);
          thumbnailBase64 = canvas.toDataURL('image/jpeg', 0.5);
          
          URL.revokeObjectURL(url);
          
          saveActivityRecord();
        };
        img.src = url;
      } else {
        saveActivityRecord();
      }

      function saveActivityRecord() {
        const newActivity: RecentActivity = {
          id: crypto.randomUUID(),
          fileName,
          toolName,
          toolPath,
          timestamp: Date.now(),
          filePath,
          thumbnailBase64,
        };

        const filtered = currentActivity.filter(
          (a) => !(a.fileName === fileName && a.toolName === toolName)
        );

        const next = [newActivity, ...filtered].slice(0, MAX_ACTIVITY);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        
        // Dispatch event to update other mounted instances
        window.dispatchEvent(new Event('activity-updated'));
      }

    } catch (e) {
      console.error('Failed to save recent activity:', e);
    }
  };

  const clearActivity = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('activity-updated'));
  };

  return {
    activity,
    addActivity,
    clearActivity,
  };
}
