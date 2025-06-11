import Customize from "./clientInterface/customize";
import DeploymentConfig from "./clientInterface/deploymentConfig";
import ProfileConfig from "./clientInterface/profileConfig";
import PlatformConnectionConfig from "./clientInterface/platformConnectionConfig";
import OnboardingQuestions from "./clientInterface/oboardingQuestions";
import { useState } from "react";

export default function ClientInterface({
  customizationData,
  expandedSection,
  selectedProfileType,
  profileName,
  profileDescription,
  questions,
  appName,
  currentQuestionIndex,
  setCurrentQuestionIndex,
  showRoulette
}) {
  
  const { general, authOptions } = customizationData;
  const isDark = general.theme === "dark";


  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div
      className={`w-[450px] h-[600px] rounded-[30px] overflow-auto shadow-lg border ${isDark
        ? "bg-gray-900 border-gray-700 text-white"
        : "bg-[#F9F9F9] border-gray-100 text-gray-900"
        } flex flex-col`}
    >
      {expandedSection === 'userOnboarding' && <p className="text-black text-[25px] w-full px-8 py-3">Profile Setup</p>}
      <div className={`${expandedSection === 'userOnboarding' ? '' : 'mb-8 mt-8'} flex flex-col items-center`}>
        {expandedSection === 'platformConnection' && <p className="text-[30px] font-semibold mb-2
        leading-[1.2]
        max-w-[80%] 
        md:text-[30px] 
        sm:text-[28px] 
        max-[410px]:text-[22px] 
        max-[360px]:text-[18px]">Connect Your Platforms</p>}

        {expandedSection !== 'platformConnection' && expandedSection !== 'userOnboarding' && <div
          className={`font-bold text-xl w-[120px] h-[70px] flex items-center justify-center ${isDark ? "text-white" : "text-black"
            }`}
        >
          {general.theme === 'light' && general.icon.light ? (
            <img src={general.icon.light} alt="Client Logo" className="h-full object-contain" />) :
            general.theme === 'dark' && general.icon.light ? (
              <img src={general.icon.dark} alt="Client Logo" className="h-full object-contain" />) : 'Client Logo'}
        </div>}
            
        
        {expandedSection === 'userOnboarding' && (
          <>
          <div className="w-full">
            <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
              {questions.length > 0 && (
                <div
                  className="bg-gray-800 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              )}
            </div>
          </div>
          </>
        )}

      </div>

      {/* Content Section */}
      <div className={`flex-grow flex-col
            flex overflow-y-auto gap-4
            ${expandedSection === 'userOnboarding' ? questions[currentQuestionIndex]?.type != 'CATEGORY_QUESTION' ? "justify-center" : "px-4" : "justify-center"}
            ${expandedSection === 'profileConfig' ? 'mb-[5rem]' :
          expandedSection === 'deploymentConfig' || expandedSection === 'userOnboarding' ? '' :
            'mb-12'}`}
      >
        {(expandedSection === 'customize' || !expandedSection) &&
          <Customize
            isDarkTheme={isDark}
            general={general}
            authOptions={authOptions}
          />}
        {expandedSection === 'profileConfig' &&
          <ProfileConfig
            profileName={profileName}
            profileDescription={profileDescription}
            selectedProfileType={selectedProfileType}

          />}
        {expandedSection === 'deploymentConfig' &&
          <DeploymentConfig
            appName={appName}
            profileName={profileName}
            selectedProfileType={selectedProfileType}
          />}

        {expandedSection === 'platformConnection' &&
          <PlatformConnectionConfig
            selectedProfileType={selectedProfileType}
            general={general}
            showRoulette={showRoulette}
          />}

        {expandedSection === 'userOnboarding' &&
          <OnboardingQuestions
            questions={questions}
            currentQuestionIndex={currentQuestionIndex}
            setCurrentQuestionIndex={setCurrentQuestionIndex}
          />
        }

      </div>

      {/* Footer */}
      <div className={`flex justify-center items-center ${isDark ? "text-gray-400" : "text-gray-500"
        }`}>
        Powered By
        <img src="/logo.png" alt="Logo" className="h-12 w-auto" />
      </div>
    </div>
  );
}
