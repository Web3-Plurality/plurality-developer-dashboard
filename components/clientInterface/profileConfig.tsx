import React from 'react'
import { Button } from '../ui/button'

type ProfileType = {
  platforms?: any[]
  profileDetails: {
    id: string
    label: string
    streamId?: string
    profileName: string
    profileDescription: string
  }
}

const ProfileConfig = ({
  selectedProfileType,
  profileName,
  profileDescription,
}: {
  selectedProfileType: ProfileType;
  profileName: string;
  profileDescription: string;
}) => {
  const title = `Welcome to Your ${selectedProfileType?.profileDetails?.id === 'custom' ? profileName : selectedProfileType?.profileDetails?.label} Profile!`
  const description = `${selectedProfileType?.profileDetails?.id === 'custom' ? profileDescription : `Earn points by connecting your ${selectedProfileType?.profileDetails?.label} profiles.`} `

  return (
    <div className="flex flex-col items-center text-center mt-10">
      <h1 className="text-[30px] font-semibold mb-2
        leading-[1.2]
        max-w-[80%] 
        md:text-[30px] 
        sm:text-[28px] 
        max-[410px]:text-[22px] 
        max-[360px]:text-[18px]">
        {title}
      </h1>
      <p className="text-[18px] mt-4 mb-6
        text-[#4F4F4F]
        max-w-[80%]
        max-[440px]:text-[16px] 
        max-[400px]:text-[14px]">
        {description}
      </p>

      <Button className="min-w-[392px] h-[50px] px-0 
        py-[23px] rounded-[10px] border-none 
        bg-[#565656] text-white flex 
        justify-center items-center mt-4 
        hover:bg-black disabled:opacity-50
        sm:min-w-[360px] max-[376px]:min-w-[250px]"
      >
        Let's Go
      </Button>
    </div>
  )
}

export default ProfileConfig
