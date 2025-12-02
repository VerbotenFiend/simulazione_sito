'use client';

import Image, { ImageProps } from 'next/image';
import { useState } from 'react';

interface FadeInImageProps extends ImageProps {
    // You can add custom props here if needed
}

export default function FadeInImage({ className, ...props }: FadeInImageProps) {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <Image
            {...props}
            className={`${className || ''} transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'
                }`}
            onLoad={(e) => {
                setIsLoaded(true);
                if (props.onLoad) props.onLoad(e);
            }}
        />
    );
}
