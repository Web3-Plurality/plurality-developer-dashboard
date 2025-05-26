import { GoalIcon, Mail } from "lucide-react"
import { IoLogoGoogle } from "react-icons/io5"

const Customize = ({ isDarkTheme, general, authOptions }) => {
    return (
        <div className="p-6 flex flex-col items-center">
            {/* Google Login */}
            {authOptions?.gmail && (
                <button className="w-full min-w-[350px] h-auto py-3 px-5 rounded-[10px] border-none bg-white shadow-[0_4px_0_rgba(0,0,0,0.09)] flex items-center justify-between mt-4 hover:bg-[#e9e9e9] max-[420px]:min-w-[calc(100%+30px)] max-[370px]:min-w-[calc(100%-30px)] max-[340px]:min-w-[calc(100%-50px)] max-[340px]:px-2.5 max-[320px]:min-w-full">
                    <div className="flex items-center gap-2.5">
                    <img src={"/google-icon.svg"} className="h-6 w-6" />
                        <p className="p-0 text-[#4F4F4F] text-[17px]">Continue with Google</p>
                    </div>
                    <img src={"/forward-icon.svg"} className="h-7 w-7" />
                </button>
            )}

            {/* Email Login */}
            {authOptions?.email && (
                <button className="w-full min-w-[350px] h-auto py-3 px-5 rounded-[10px] border-none bg-white shadow-[0_4px_0_rgba(0,0,0,0.09)] flex items-center justify-between mt-4 hover:bg-[#e9e9e9] max-[420px]:min-w-[calc(100%+30px)] max-[370px]:min-w-[calc(100%-30px)] max-[340px]:min-w-[calc(100%-50px)] max-[340px]:px-2.5 max-[320px]:min-w-full">
                    <div className="flex items-center gap-2.5">
                    <img src={"/mail-icon.svg"} className="h-6 w-6" />
                        <p className="p-0 text-[#4F4F4F] text-[17px]">Continue with Email</p>
                    </div>
                    <img src={"/forward-icon.svg"} className="h-7 w-7" />
                </button>
            )}

            {/* Metamask Login */}
            {authOptions?.metamask && (
                <button className="w-full min-w-[350px] h-auto py-3 px-5 rounded-[10px] border-none bg-white shadow-[0_4px_0_rgba(0,0,0,0.09)] flex items-center justify-between mt-4 hover:bg-[#e9e9e9] max-[420px]:min-w-[calc(100%+30px)] max-[370px]:min-w-[calc(100%-30px)] max-[340px]:min-w-[calc(100%-50px)] max-[340px]:px-2.5 max-[320px]:min-w-full">
                    <div className="flex items-center gap-2.5">
                    <img src={"/metamask-icon.svg"} className="h-7 w-7" />
                        <p className="p-0 text-[#4F4F4F] text-[17px]">Continue with Metamask</p>
                    </div>
                    <img src={"/forward-icon.svg"} className="h-7 w-7" />
                </button>
            )}

        </div>
    )
}

export default Customize
