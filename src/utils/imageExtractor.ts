// ============================================
// ELECTROMATE AI — Image Extractor
// Extract images from markdown content
// ============================================

export interface ExtractedImage {
  url: string;
  alt: string;
  prompt: string;
}

/**
 * Extract image URLs and metadata from markdown content
 * Supports: ![alt](url) format
 */
export const extractImagesFromMarkdown = (content: string): ExtractedImage[] => {
  const images: ExtractedImage[] = [];
  
  // Match markdown image syntax: ![alt](url)
  const markdownImageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  let match;

  while ((match = markdownImageRegex.exec(content)) !== null) {
    const [, alt, url] = match;
    
    // Skip if not a valid image URL (must be data: or http/https)
    if (!url.match(/^(data:|https?:)/)) {
      continue;
    }

    images.push({
      url,
      alt: alt || 'Generated diagram',
      prompt: alt || 'Circuit diagram',
    });
  }

  return images;
};

/**
 * Download image to user's desktop
 */
export const downloadImageToDesktop = async (imageUrl: string, filename: string = 'electromate-image.png'): Promise<void> => {
  try {
    // If it's a data URL
    if (imageUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // If it's an external URL, fetch it with CORS support
    try {
      const response = await fetch(imageUrl, {
        mode: 'cors',
        credentials: 'omit',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Downloaded file is empty');
      }
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the object URL
      setTimeout(() => URL.revokeObjectURL(link.href), 100);
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      // Fallback: try opening in new tab and right-click to save
      throw new Error('Could not download directly. Please right-click the image and select "Save image as"');
    }
  } catch (error) {
    console.error('Failed to download image:', error);
    throw error;
  }
};

/**
 * Generate filename for downloaded image
 */
export const generateImageFilename = (prompt: string = 'circuit-diagram'): string => {
  const timestamp = new Date().getTime();
  const sanitized = prompt
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);
  
  return `electromate-${sanitized || 'image'}-${timestamp}.png`;
};
