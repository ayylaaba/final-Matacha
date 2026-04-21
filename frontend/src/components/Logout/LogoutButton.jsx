// 'use client';

// import { useRouter } from "next/navigation";
// import { LogOut } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// export default function LogoutButton({ compact = true }) {
//   const router = useRouter();

//   const handleLogout = async () => {
//     try {
//       const response = await fetch('/api/logout', {
//         method: 'POST',
//         credentials: 'include' // Important for cookies
//       });

//       if (response.ok) {
//         // Clear frontend storage
//         localStorage.removeItem('token');
//         localStorage.removeItem('userId');
        
//         // Redirect to login page
//         router.push('/login');
//       }
//     } catch (error) {
//       console.error('Logout failed:', error);
//     }
//   };

//   return (
//     <Tooltip>
//       <TooltipTrigger asChild>
//         <Button
//           variant="ghost"
//           size="icon"
//           aria-label="Logout"
//           onClick={handleLogout}
//           className="relative cursor-pointer w-8 md:w-12 h-8 md:h-12 rounded-lg flex items-center justify-center hover:scale-105"
//         >
//           <LogOut className="w-5 h-5" />
//         </Button>
//       </TooltipTrigger>
//       <TooltipContent side="right">
//         <p>Logout</p>
//       </TooltipContent>
//     </Tooltip>
//   );
// }


'use client';

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction
} from "@/components/ui/alert-dialog";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');

        router.push('/login');
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="cursor-pointer w-8 md:w-12 h-8 md:h-12"
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to logout?
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex justify-end gap-2">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleLogout}>
            Logout
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}