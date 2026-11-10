"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { supabase } from "@/src/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Password-reset emails link back here. Supabase puts `type=recovery` in the
    // URL hash (implicit flow) or query, so check both, and also listen for the
    // PASSWORD_RECOVERY event, then send the user to the reset form.
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const urlParams = new URLSearchParams(window.location.search);
    const isRecovery =
      hashParams.get("type") === "recovery" || urlParams.get("type") === "recovery";

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && isRecovery)) {
          router.replace("/reset-password");
        } else if (event === "SIGNED_IN") {
          router.push("/dashboard");
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [router]);

  return (
    <div className="flex justify-center items-center min-h-screen">
      <Auth
        supabaseClient={supabase}
        appearance={{ theme: ThemeSupa }}
        redirectTo={process.env.NEXT_PUBLIC_REDIRECT_URL}
        providers={[]}
        // view="sign_in" 
        // showLinks={false}
      />
    </div>
  );
}
// "use client";

// import { useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { Auth } from "@supabase/auth-ui-react";
// import { ThemeSupa } from "@supabase/auth-ui-shared";
// import { supabase } from "@/src/lib/supabase";

// export default function LoginPage() {
//   const router = useRouter();

//   useEffect(() => {
//     // ตรวจ session ปกติ
//     supabase.auth.getSession().then(({ data: { session } }) => {
//       if (session?.user) router.push("/dashboard");
//     });

//     // listener สำหรับ login/out ปกติ
//     const { data: listener } = supabase.auth.onAuthStateChange(
//       (event, session) => {
//         if (session?.user) {
//           router.push("/dashboard");
//         }
//       }
//     );
//     return () => listener.subscription.unsubscribe();
//   }, [router]);

//   return (
//     <div className="flex justify-center items-center min-h-screen">
//       <Auth
//         supabaseClient={supabase}
//         appearance={{ theme: ThemeSupa }}
//         // ไม่ตั้ง redirectTo ที่นี่สำหรับ Email/Password
//       />
//     </div>
//   );
// }
