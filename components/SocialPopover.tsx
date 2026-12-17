import { contact } from "@/lib/content";
import { Icon, type IconName } from "./Icon";
import { SiteLink } from "./SiteLink";
import { useSite } from "./site-context";

const links: { label: string; icon: IconName; url: string }[] = [
  { label: "GitHub", icon: "github", url: contact.github.url },
  { label: "LinkedIn", icon: "linkedin", url: contact.linkedin.url },
  { label: "Instagram", icon: "instagram", url: contact.instagram.url },
  // Hidden for now:
  // { label: "LeetCode", icon: "leetcode", url: contact.leetcode.url },
  // Hidden for now:
  // { label: "Discord", icon: "discord", url: contact.discord.url },
  { label: "Gmail", icon: "mail", url: `mailto:${contact.email}` },
];

export function SocialPopover() {
  const { socialOpen, setSocialOpen } = useSite();
  return (
    <div
      className={`social${socialOpen ? " open" : ""}`}
      role="dialog"
      aria-label="Social links"
      data-social
    >
      <div className="hd">
        <span className="lab">Connect &amp; follow</span>
        <button type="button" aria-label="Close" onClick={() => setSocialOpen(false)}>
          ✕
        </button>
      </div>
      <div className="grid">
        {links.map(({ label, icon, url }) => (
          <SiteLink key={label} href={url}>
            <Icon name={icon} />
            {label}
          </SiteLink>
        ))}
      </div>
    </div>
  );
}
