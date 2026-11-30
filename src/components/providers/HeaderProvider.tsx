"use client";

import React, { createContext, ReactNode, useContext, useState } from "react";
import Menu from "../header/Menu";
import { ContactPageProps, SocialProps } from "@/_lib/interfaces";
import { ENUM_SOCIALS } from "@/_lib/enums";
import { cn } from "@/_lib/utils/cn";

type HeaderContextType = {
  contact: ContactPageProps | null;
  social: SocialProps | null;
  isLoading: boolean;
  isMenuVisible: boolean;
  setMenuVisible: (visible: boolean) => void;
  forceOpaque?: boolean;
};

const HeaderContext = createContext<HeaderContextType | undefined>(undefined);

const MOCK_CONTACT: ContactPageProps = {
  Contact: {
    Email: "Fotislir@outlook.com",
    Telephone: "+30 6951442347",
  },
};

const MOCK_SOCIAL: SocialProps = {
  Social: {
    Facebook: "https://facebook.com/example",
    Instagram: "https://instagram.com/example",
    Linkedin: "https://linkedin.com/company/example",
  },
  name: ENUM_SOCIALS.FACEBOOK,
  url: "",
  icon: { url: "" },
};

export function HeaderProvider({
  children,
  forceOpaque = false,
  dropDownMenu,
}: {
  children?: ReactNode;
  forceOpaque: boolean;
  dropDownMenu: ReactNode;
}) {
  // Static data, so the menu renders on the server and crawlers see its links.
  const contact = MOCK_CONTACT;
  const social = MOCK_SOCIAL;
  const isLoading = false;
  const [isMenuVisible, setIsMenuVisible] = useState<boolean>(true);

  const setMenuVisible = (visible: boolean) => {
    setIsMenuVisible(visible);
  };

  return (
    <HeaderContext.Provider
      value={{
        contact,
        social,
        isLoading,
        isMenuVisible,
        setMenuVisible,
        forceOpaque,
      }}
    >
      <header className={cn("relative")}>
        <Menu dropDownMenu={dropDownMenu} />
      </header>
      {children}
    </HeaderContext.Provider>
  );
}

// Custom hook to use HeaderContext
export function useHeaderContext() {
  const context = useContext(HeaderContext);
  if (context === undefined) {
    throw new Error("useHeaderContext must be used within a HeaderProvider");
  }
  return context;
}
