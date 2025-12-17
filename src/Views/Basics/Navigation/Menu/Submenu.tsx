import { ChevronRight } from "@mui/icons-material";
import { ListItemText, Menu, MenuItem } from "@mui/material";
import * as React from "react";

export default function({
  label,
  children,
  activeSubmenu,
  setActiveId,
  activeSubAnchorEl,
  setActiveSubAnchorEl
}: {
  label: string;
  children: React.ReactNode;
  activeSubmenu: string | null,
  setActiveId: (id: string | null) => void
  activeSubAnchorEl: HTMLElement | null
  setActiveSubAnchorEl: (el: HTMLElement | null) => void
}) {
	const subOpen = activeSubmenu === label

	const openSub = (e: React.MouseEvent<HTMLElement>) => {
		setActiveId(label)
		setActiveSubAnchorEl(e.currentTarget)
	};


	const closeSub = () => {
		setActiveId(null)
		setActiveSubAnchorEl(null)
	};


	return (
		<>
			{/* MenuItem adding a submenu to the upper menu */}
			<MenuItem
				onMouseEnter={openSub}
				// onMouseLeave={closeSub}
				onClick={(e) => {
					openSub(e)				
				}}
				selected={subOpen}
			>
				{/* {label} */}
				<ListItemText primary={label} />
				<ChevronRight />
					
			</MenuItem>

			{/* The submenu itself */}
			<Menu
				anchorEl={activeSubAnchorEl}
				open={subOpen}
				onClose={closeSub}
				onMouseLeave={closeSub}
				disableAutoFocus
				disableEnforceFocus
				disableAutoFocusItem
				anchorOrigin={{ vertical: "top", horizontal: "right" }}
				transformOrigin={{ vertical: "top", horizontal: "left" }}
				slotProps={{ list: { onMouseLeave: closeSub } }}
			>
				{children}
			</Menu>
    	</>
	);
}