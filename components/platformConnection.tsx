import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import axios from "axios";

// Define ProfileType interface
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


// TODO we need to refactor this
// const platformTags: Record<string, string[]> = {
//   SOCIAL: ["twitter", "facebook"],
//   MUSIC: ["twitter"],
//   GAMING: ["roblox"],
//   PROFESSIONAL: ["twitter", "facebook", "roblox"],
// };

// Define General interface for the customization data
interface General {
  theme: 'light' | 'dark';
  icon: {
    light: string;
    dark: string;
  };
}


interface PlatformConnectionProps {
  selectedProfileType: ProfileType;
  setSelectedProfileType: (tags: string[]) => void;
  // general: General;
}

export const PlatformConnection: React.FC<PlatformConnectionProps> = ({
  selectedProfileType,
  setSelectedProfileType,
  // general
}) => {
  const [selectedCustomTag, setSelectedCustomTag] = useState<string>("");
  const [availableCustomTags, setAvailableCustomTags] = useState<string[]>([]);

  useEffect(() => {
      setSelectedProfileType({...selectedProfileType, platforms: selectedProfileType?.platforms || []})
  }, []);

  useEffect(() =>{
    if(availableCustomTags?.length || selectedProfileType?.profileDetails?.id !== 'custom') return;
    const fetchCustomPlaforms = async () => {
      try{
        const response = await axios.get(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/platforms`)
        if(response && response.data && response.data.data){
          setAvailableCustomTags(response.data.data.platforms)
        }
      }
      catch (error) {
        console.error("Error fetching custom platforms:", error);
      }
    }

    fetchCustomPlaforms();
  }, [selectedProfileType?.profileDetails?.id])

  const handleAddCustomTag = () => {
    if (selectedCustomTag && !selectedProfileType?.platforms?.includes(selectedCustomTag)) {
      setSelectedProfileType({...selectedProfileType, platforms: [...selectedProfileType?.platforms, selectedCustomTag]})
    }
  };

  const handleRemoveCustomTag = (tag: string) => {
    setSelectedProfileType({...selectedProfileType, platforms: selectedProfileType?.platforms?.filter((t) => t !== tag)})
  };

  const renderTags = () => {
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {selectedProfileType?.platforms?.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="text-sm px-2 py-1 opacity-70 flex items-center"
          >
            {tag}
            {selectedProfileType?.profileDetails?.id === "custom" && (
              <X
                size={14}
                className="ml-1 cursor-pointer"
                onClick={() => handleRemoveCustomTag(tag)}
              />
            )}
          </Badge>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {selectedProfileType?.profileDetails?.id !== "custom" ?
      <div className="flex gap-2 flex-wrap">
       You are all set for <b>{selectedProfileType?.profileDetails?.label}</b> Profile
      </div>

      : (
        <div className="flex items-center gap-2">
          <Select onValueChange={setSelectedCustomTag}>
            <SelectTrigger className="w-[170px] h-8 text-sm">
              <SelectValue placeholder="Select a platform" />
            </SelectTrigger>
            <SelectContent>
              {availableCustomTags?.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            className="h-8 px-3"
            onClick={handleAddCustomTag}
            disabled={!selectedCustomTag}
          >
            Add
          </Button>
        </div>
      )}

      <div>
        <span className="text-sm text-muted-foreground">Contains:</span>
        {renderTags()}
      </div>
    </div>
  );
};
