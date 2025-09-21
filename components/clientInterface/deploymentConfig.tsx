"use client"

import { Button } from "@/components/ui/button"

interface ConfirmationDialogProps {
  appName: string
  profileName: string
  selectedProfileType: any
}

export default function DeploymentConfig({ appName, profileName, selectedProfileType }: ConfirmationDialogProps) {
  console.log(selectedProfileType, 'sele')
  return (
    <div className="max-w-sm mx-auto rounded-xl overflow-hidden">
      <div className="p-6 flex flex-col items-center">

        {/* Heading */}
        <h2 className="text-xl font-semibold mb-3 text-center">Confirm your choices</h2>

        {/* Description */}
        <p className="text-sm text-gray-700 mb-4 text-center">
          You are allowing <span className="font-semibold">{appName}</span> to access private data from your{" "}
          <span className="font-semibold">{profileName !== '<profile_name>' ? profileName : `${selectedProfileType?.profileDetails?.profileName} profile`}</span>:
        </p>

        {/* Data Points List */}
        <ul className="text-sm text-gray-700 mb-6 self-start list-disc pl-5 space-y-1">
          <li>Interests</li>
          <li>Reputation</li>
          <li>Badges</li>
          <li>Collections</li>
          <li>Connected Platform IDs</li>
        </ul>

        {/* Warning */}
        <div className="mb-6 w-full">
          <p className="text-sm font-medium mb-1">Make sure you trust {appName}.</p>
          <p className="text-xs text-gray-600">Learn about the privacy policy and risks</p>
        </div>

        {/* Buttons */}
        <div className="flex justify-between w-full mb-4">
          <Button variant="ghost" className="text-gray-700 hover:bg-gray-100">
            Decline
          </Button>

          <Button className="bg-gray-800 hover:bg-gray-700 text-white">
            Accept
          </Button>
        </div>

      </div>
    </div>
  )
}
