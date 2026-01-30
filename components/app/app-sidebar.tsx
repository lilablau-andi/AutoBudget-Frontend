import {
  BlockGameIcon,
  DashboardSpeed01Icon,
  Coins01Icon,
  RacingFlagIcon,
  AlertDiamondIcon,
  PlusSignIcon,
  Brain03Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logo } from "../ui/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { NavUser } from "../ui/nav-user";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import AddExpenseDialog from "../expenses/add-expense-dialog";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/app/dashboard",
    icon: DashboardSpeed01Icon,
  },
  {
    title: "Transaktionen",
    url: "#",
    icon: Coins01Icon,
    isActive: true,
    items: [
      {
        title: "Alle Transaktionen",
        url: "/app/transaktionen/all",
      },
      {
        title: "Ausgaben",
        url: "/app/transaktionen/ausgaben",
      },
      {
        title: "Einnahmen",
        url: "/app/transaktionen/einnahmen",
      },
    ],
  },
  {
    title: "Kategorien",
    url: "/app/kategorien",
    icon: BlockGameIcon,
  },
  // Auskommentiert für Später - WIP
  // {
  //   title: "Ziele",
  //   url: "/ziele",
  //   icon: RacingFlagIcon,
  // },
  {
    title: "Budgets",
    url: "/app/budgets",
    icon: AlertDiamondIcon,
  },
  // Auskommentiert für Später - WIP
  // {
  //   title: "Prognosen",
  //   url: "/prognosen",
  //   icon: Brain03Icon,
  // },
];

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
};

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {/* <SidebarGroupLabel>Application</SidebarGroupLabel> */}
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <AddExpenseDialog defaultType="expense" />
              </SidebarMenuItem>
              {items.map((item) => {
                if (item.items && item.items.length > 0) {
                  return (
                    <Collapsible
                      key={item.title}
                      defaultOpen={item.isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger
                          render={<SidebarMenuButton tooltip={item.title} />}
                        >
                          <HugeiconsIcon icon={item.icon} />
                          <span>{item.title}</span>
                          <HugeiconsIcon
                            icon={ArrowRight01Icon}
                            className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90"
                          />
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  render={<a href={subItem.url} />}
                                >
                                  <span>{subItem.title}</span>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton render={<a href={item.url} />}>
                      <HugeiconsIcon icon={item.icon} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
