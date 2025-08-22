import { Workflow } from "lucide-react";
import Image from "next/image";

function Footer() {
  return (
    <footer className="bg-background h-auto flex w-full gap-6 justify-between flex-wrap items-center shadow-2xl min-h-14">
      <div className="bg-background flex flex-wrap items-center gap-3">
        <Image src={"/nvc-logo.png"} alt="nvc" width={60} height={60} />

        <p>&copy; {new Date().getFullYear()} Nvc. All rights reserved.</p>
      </div>

      <div className="flex items-center gap-1 sm:mx-0 mx-auto">
        <Workflow />
      </div>
    </footer>
  );
}

export default Footer;
