

// import React, { createContext, useContext, useMemo, useState } from "react";


// type OutletContextType = {
//   content: React.ReactNode;
//   setContent: React.Dispatch<React.SetStateAction<React.ReactNode>>;
//   clearContent: () => void;
// };
// const OutletContext = createContext<OutletContextType | null>(null);


// export function CustomOutletProvider({ children }: { children: React.ReactNode }) {
//   const [content, setContent] = useState<React.ReactNode>(null);

//   const value = useMemo(() => ({
//     content,
//     setContent,
//     clearContent: () => setContent(null),
//   }), [content]);

//   return (
//     <OutletContext.Provider value={value}>
//       {children}
//     </OutletContext.Provider>
//   );
// }

// export function useOutlet() {
//   const context = useContext(OutletContext);
//   if (!context) {
//     throw new Error("useOutlet must be used inside OutletProvider");
//   }
//   return context;
// }

// export function CustomOutlet({ fallback = null } : { fallback?: React.ReactNode }) {
//   const { content } = useOutlet();
//   return content ?? fallback;
// }