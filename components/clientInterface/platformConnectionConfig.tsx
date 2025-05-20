import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';

// Define ProfileType interface if not already imported
interface ProfileType {
  id: string;
  label: string;
  streamId?: string;
  platforms?: any[];
}

// Define General interface for the customization data
interface General {
  theme: 'light' | 'dark';
  icon: {
    light: string;
    dark: string;
  };
}

// Map of platform names to their icon files for both light and dark themes
const platformIcons: Record<string, { light: string; dark: string }> = {
  Twitter: {
    light: '/images/twitter-icon.png',
    dark: '/images/twitter-icon-colored.png'
  },
  Meta: {
    light: '/images/meta-icon.png',
    dark: '/images/meta-icon-colored.png'
  },
  Roblox: {
    light: '/images/roblox-icon.png',
    dark: '/images/roblox-icon-colored.png'
  },
  Snapchat: {
    light: '/images/snapchat-icon.png',
    dark: '/images/snapchat-icon-colored.png'
  },
  Instagram: {
    light: '/images/insta-icon.png',
    dark: '/images/insta-icon-colored.png'
  },
  TikTok: {
    light: '/images/tiktok-icon.png',
    dark: '/images/tiktok-icon-colored.png'
  },
  Fortnite: {
    light: '/images/fortnite-icon.png',
    dark: '/images/fortnite-icon-colored.png'
  },
  Decentraland: {
    light: '/images/decentraland-icon.png',
    dark: '/images/decentraland-icon-colored.png'
  },
  Spatial: {
    light: '/images/spatial-icon.png',
    dark: '/images/spatial-icon-colored.png'
  },
  Journey: {
    light: '/images/journey-icon.png',
    dark: '/images/journey-icon-colored.png'
  },
  Apple: {
    light: '/images/apple-icon.png',
    dark: '/images/apple-icon-colored.png'
  },
};

// Fallback logo if no custom logo or platform is available
const DEFAULT_LOGO = '/logo.png';

interface PlatformConnectionConfigProps {
  selectedProfileType: ProfileType;
  onSkip?: () => void;
  general: General;
  showRoulette: boolean;
}

const PlatformConnectionConfig: React.FC<PlatformConnectionConfigProps> = ({
  selectedProfileType,
  general,
  onSkip,
  showRoulette
}) => {
  const isDark = general.theme === "dark";
  // Use theme from general object or default to 'light' if not available


  // Get the platforms from the selected profile type
  const hasPlatforms = selectedProfileType?.platforms && selectedProfileType.platforms.length > 0;
  const platforms = hasPlatforms ? selectedProfileType.platforms : [];

  // TODO whats the reason to have a centerPlatform and a satellite platforms?
  // // Get the center platform if available, otherwise null
  // const centerPlatform = platforms.length > 0 ? platforms[0] : null;
  // console.log("centerPlatform", platforms)
  // // Satellite platforms are displayed around the center
  // const satellitePlatforms = platforms.slice(1);
  const satellitePlatforms = platforms

  // Helper function to get the correct icon based on theme
  const getIconForPlatform = (platform: string) => {
    if (platform && platformIcons[platform]) {
      return platformIcons[platform][isDark ? 'dark' : 'light'];
    }
    return DEFAULT_LOGO;
  };

  // Get appropriate logo based on theme
  const getLogo = () => {
    if (isDark && general.icon.dark) {
      return general.icon.dark;
    } else if (!isDark && general.icon.light) {
      return general.icon.light;
    }
    return DEFAULT_LOGO;
  };

  // Check if we should use the custom logo
  const shouldUseCustomLogo = general?.icon?.light || general?.icon?.dark;

  if (showRoulette) {
    return <div className="text-sm text-gray-500 mb-4 text-center">
      No platforms available for this app.
    </div>
  }

  if (!hasPlatforms) {
    return <div className="text-sm text-gray-500 mb-4 text-center">
      No platforms available for this profile type.
    </div>
  }

  const isLargeInterface = satellitePlatforms && satellitePlatforms.length > 4;
  const isMediumInterface = satellitePlatforms && satellitePlatforms.length > 1 && satellitePlatforms.length < 5;
  const isSmallInterface = satellitePlatforms && satellitePlatforms.length == 1;

  return (
    <div
      className={`${isMediumInterface ? 'w-[77%]' : 'w-full'} flex gap-2 justify-around  max-w-sm mx-auto rounded-xl overflow-hidden p-1.5`}
      style={{
        boxShadow: `${isMediumInterface ? '4px 4px 8px rgba(0, 0, 0, 0.2), -4px -4px 8px rgba(255, 255, 255, 0.7), inset 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 -2px 4px rgba(255, 255, 255, 0.7)' : ''}`
      }}
    >
      {isLargeInterface && (
        <div className="relative w-96 h-96 mb-6">
          {/* Background circle */}
          <div className="absolute inset-0">
            <Image
              src="/images/circle.png"
              alt="Circle background"
              fill
              className="object-contain"
              priority
            />
          </div>

          {/* Center logo - always display the main logo or app icon */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="p-3 rounded-full flex items-center justify-center">
              {shouldUseCustomLogo && getLogo() ? (
                // Use custom logo if available and valid
                <div className="w-[120px] h-[120px] relative flex items-center justify-center overflow-hidden rounded-full">
                  <img
                    src={getLogo() || "/placeholder.svg"}
                    alt="App Logo"
                    className="max-w-[80%] max-h-[80%] object-contain"
                    style={{
                      objectPosition: "center",
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none"
                    }}
                  />
                </div>
              ) : (
                // Use default logo if no platform or custom logo
                <div className="w-[120px] h-[120px] relative flex items-center justify-center overflow-hidden rounded-full">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%]">
                    <Image
                      src={getLogo()}
                      alt="Default Logo"
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Satellite platforms positioned in a circle */}
          {satellitePlatforms?.map((platform, index) => {
            // Calculate position on the circle
            const offset = satellitePlatforms.length === 4
              ? Math.PI / 2
              : satellitePlatforms.length === 5
                ? Math.PI / 3.4
                : Math.PI / 6;

            const angle = (index * (2 * Math.PI / satellitePlatforms.length)) + offset;
            // Radius - distance from center
            const radius = 150;

            // Calculate x and y position
            const x = Math.round(Math.cos(angle) * radius);
            const y = Math.round(Math.sin(angle) * radius);

            return (
              <div
                key={platform}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 p-2 rounded-full flex items-center justify-center"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`
                }}
              >
                <div className="w-[65px] h-[65px] relative rounded-full overflow-hidden">
                  <Image
                    src={getIconForPlatform(platform)}
                    alt={platform}
                    fill
                    className="object-contain rounded-full cursor-pointer hover:scale-105 transition-transform duration-200"
                  />
                </div>
              </div>


            );
          })}
        </div>
      )}

      {isMediumInterface && satellitePlatforms.map((platform) => (
        <div
          key={platform} className="w-[70px] h-[70px] relative rounded-full overflow-hidden">
          <Image
            src={getIconForPlatform(platform)}
            alt={platform}
            fill
            className="object-contain rounded-full cursor-pointer hover:scale-115 transition-transform duration-200"
          />
        </div>
      ))}

      {isSmallInterface && (
        <div
          className="flex flex-col gap-4 p-2 rounded-2xl min-w-[300px] mt-10"
          style={{
            background: '#e7e5e5',
            padding: '15px 30px 15px 10px',
            boxShadow: `4px 4px 8px rgba(0, 0, 0, 0.2), -4px -4px 8px rgba(255, 255, 255, 0.7), inset 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 -2px 4px rgba(255, 255, 255, 0.7)`
          }}
        >
          {platforms.map((platform) => (
            <div
              key={platform}
              className="flex items-center gap-4 w-[270px] h-[50px] cursor-pointer icon"
            >
              <div className="w-50 h-50 rounded-full overflow-hidden small-icon">
                <Image
                  src={getIconForPlatform(platform)}
                  alt={platform}
                  width={60}
                  height={60}
                  className="object-contain hover:scale-110 transition-transform duration-200"
                />
              </div>
              <p className="text-[#545454] text-[20px]">
                Connect {platform}
              </p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default PlatformConnectionConfig; 