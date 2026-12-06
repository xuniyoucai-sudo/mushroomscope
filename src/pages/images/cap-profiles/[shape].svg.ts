import type { APIRoute } from 'astro';
import { capProfiles } from '../../../lib/cap-profiles';

export const getStaticPaths = () =>
  capProfiles.map((profile) => ({ params: { shape: profile.key }, props: { profile } }));

export const GET: APIRoute = ({ props }) => {
  const profile = props.profile as (typeof capProfiles)[number];
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100" role="img"><title>${profile.name} cap profile</title><desc>${profile.description} Educational shape diagram by MushroomScope. No edibility determination.</desc><rect width="120" height="100" rx="8" fill="#f4f7f2"/><path d="M55 58h10v31H55z" fill="#f3e0bd" stroke="#364333" stroke-width="2"/><path d="${profile.path}" fill="#9fbb8d" stroke="#364333" stroke-width="2" stroke-linejoin="round"/></svg>`, {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
};
