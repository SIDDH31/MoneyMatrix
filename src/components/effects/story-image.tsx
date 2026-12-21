'use client';
import Image from 'next/image';
import { useState } from 'react';
import { stories } from './config';
export function StoryImage({ index }: { index: number }) {
  const story = stories[index];
  const [failed, setFailed] = useState(false);
  return (
    <div className="story-photo">
      {failed ? (
        <span>{story.title}</span>
      ) : (
        <Image
          src={story.src}
          width={800}
          height={600}
          alt={story.title}
          loading="lazy"
          unoptimized
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
