
import { StylePreset } from './types';

export const CUSTOM_STYLE_ID = 'custom-style';

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'corporate-grey',
    name: 'Corporate Grey',
    description: 'Classic studio backdrop for LinkedIn and resumes.',
    prompt: 'Transform this person into a high-end professional corporate headshot with a solid neutral grey studio backdrop. The person should be wearing formal business attire like a blazer or suit. Lighting should be soft and flattering studio lighting.',
    thumbnail: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    id: 'modern-tech',
    name: 'Modern Tech Office',
    description: 'Dynamic office setting with depth and warm lighting.',
    prompt: 'Transform this person into a professional headshot for a tech company. The background should be a modern, slightly blurred glass office with warm indoor lighting and plants. Attire should be business casual like a high-quality sweater or button-down shirt.',
    thumbnail: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    id: 'outdoor-natural',
    name: 'Outdoor Natural',
    description: 'Soft natural light in an upscale outdoor environment.',
    prompt: 'Transform this person into a professional headshot with natural outdoor lighting. The background should be a softly blurred park or high-end urban garden. The lighting should be golden hour style, warm and professional. Attire should be smart casual.',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    id: 'minimalist-white',
    name: 'Minimalist White',
    description: 'Clean, bright, and modern high-key aesthetic.',
    prompt: 'Transform this person into a minimalist professional headshot with a bright white, clean background. High-key lighting, sharp focus on the face, wearing sleek modern professional attire.',
    thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200'
  }
];
