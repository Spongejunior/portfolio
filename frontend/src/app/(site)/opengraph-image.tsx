import { ImageResponse } from 'next/og';
import { getProfile } from '@/lib/api';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Portfolio';

export default async function OpenGraphImage() {
  const profile = await getProfile();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 90,
          background: '#f5f7fa',
          color: '#0f1b2d',
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>{profile.fullName}</div>
        <div style={{ marginTop: 28, fontSize: 40, color: '#1d4ed8' }}>{profile.titles.join(', ')}</div>
        {profile.location && <div style={{ marginTop: 28, fontSize: 32, color: '#52607a' }}>{profile.location}</div>}
      </div>
    ),
    size,
  );
}
