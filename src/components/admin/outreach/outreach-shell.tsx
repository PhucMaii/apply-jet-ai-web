import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"
import {
	CalendarDays,
	HelpCircle,
	LayoutDashboard,
	ListOrdered,
	LogOut,
	MessageSquareQuote,
} from "lucide-react"
import { useAuth } from "@/context/auth-context"
import {
	OUTREACH_COPY,
	OUTREACH_NAV,
	OUTREACH_NAV_HREF,
	type OutreachNavKey,
} from "@/lib/outreach-dashboard"
import { cn } from "@/lib/utils"

interface OutreachShellProps {
	activeNav: OutreachNavKey
	children: ReactNode
	headerActions?: ReactNode
}

const NAV_ITEMS = [
	{
		key: OUTREACH_NAV.overview,
		label: OUTREACH_COPY.overview,
		href: OUTREACH_NAV_HREF[OUTREACH_NAV.overview],
		icon: LayoutDashboard,
		end: true,
	},
	{
		key: OUTREACH_NAV.queue,
		label: OUTREACH_COPY.queue,
		href: OUTREACH_NAV_HREF[OUTREACH_NAV.queue],
		icon: ListOrdered,
		end: false,
	},
	{
		key: OUTREACH_NAV.content,
		label: OUTREACH_COPY.content,
		href: OUTREACH_NAV_HREF[OUTREACH_NAV.content],
		icon: CalendarDays,
		end: false,
	},
] as const

export function OutreachShell({
	activeNav,
	children,
	headerActions,
}: OutreachShellProps) {
	const { user, signOut } = useAuth()
	const email = user?.email

	return (
		<div className="outreach-shell min-h-dvh bg-[var(--outreach-canvas)] text-[var(--outreach-ink)]">
			<div className="flex min-h-dvh">
				<aside className="hidden w-[4.5rem] shrink-0 flex-col items-center border-r border-[var(--outreach-border)] bg-[var(--outreach-panel)] py-5 md:flex lg:w-56 lg:items-stretch lg:px-3">
					<div className="mb-8 flex items-center justify-center gap-2.5 lg:justify-start lg:px-2">
						<span className="flex size-9 items-center justify-center rounded-xl bg-[var(--outreach-accent)] text-white shadow-sm">
							<MessageSquareQuote className="size-4" aria-hidden />
						</span>
						<div className="hidden min-w-0 lg:block">
							<p className="truncate text-sm font-semibold tracking-tight">
								{OUTREACH_COPY.productName}
							</p>
							<p className="truncate text-xs text-[var(--outreach-muted)]">
								{OUTREACH_COPY.workspace}
							</p>
						</div>
					</div>

					<nav
						className="flex flex-1 flex-col items-center gap-1 lg:items-stretch"
						aria-label={OUTREACH_COPY.overview}
					>
						{NAV_ITEMS.map((item) => {
							const Icon = item.icon
							const isActive = activeNav === item.key
							return (
								<NavLink
									key={item.key}
									to={item.href}
									end={item.end}
									className={cn(
										"flex size-11 items-center justify-center rounded-xl transition-colors lg:h-10 lg:w-full lg:justify-start lg:gap-2.5 lg:px-3",
										isActive
											? "bg-[var(--outreach-accent-soft)] text-[var(--outreach-accent-ink)]"
											: "text-[var(--outreach-muted)] hover:bg-[var(--outreach-sunken)] hover:text-[var(--outreach-ink)]",
									)}
									aria-current={isActive ? "page" : undefined}
									title={item.label}
								>
									<Icon className="size-4 shrink-0" aria-hidden />
									<span className="hidden text-sm font-medium lg:inline">
										{item.label}
									</span>
								</NavLink>
							)
						})}
					</nav>

					<div className="mt-auto flex flex-col items-center gap-2 lg:items-stretch">
						<button
							type="button"
							className="flex size-11 items-center justify-center rounded-xl text-[var(--outreach-muted)] hover:bg-[var(--outreach-sunken)] lg:h-10 lg:w-full lg:justify-start lg:gap-2.5 lg:px-3"
							title="Help"
						>
							<HelpCircle className="size-4" aria-hidden />
							<span className="hidden text-sm lg:inline">Help</span>
						</button>
						<button
							type="button"
							onClick={() => void signOut()}
							className="flex size-11 items-center justify-center rounded-xl text-[var(--outreach-muted)] hover:bg-[var(--outreach-sunken)] lg:h-10 lg:w-full lg:justify-start lg:gap-2.5 lg:px-3"
							title={OUTREACH_COPY.productName}
						>
							<LogOut className="size-4" aria-hidden />
							<span className="hidden truncate text-sm lg:inline">
								{email ?? "Sign out"}
							</span>
						</button>
					</div>
				</aside>

				<div className="flex min-w-0 flex-1 flex-col">
					<header className="flex items-center justify-between gap-3 border-b border-[var(--outreach-border)] bg-[var(--outreach-panel)]/90 px-4 py-3 backdrop-blur-md sm:px-6">
						<div className="min-w-0 md:hidden">
							<p className="text-sm font-semibold">
								{OUTREACH_COPY.productName}
							</p>
							<p className="text-xs text-[var(--outreach-muted)]">
								{OUTREACH_COPY.workspace}
							</p>
						</div>
						<div className="hidden text-sm text-[var(--outreach-muted)] md:block">
							{email}
						</div>
						<div className="flex flex-wrap items-center justify-end gap-2">
							{headerActions}
						</div>
					</header>

					<main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
						{children}
					</main>

					<nav
						className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[var(--outreach-border)] bg-[var(--outreach-panel)] px-2 py-2 md:hidden"
						aria-label="Mobile"
					>
						{NAV_ITEMS.map((item) => {
							const Icon = item.icon
							const isActive = activeNav === item.key
							return (
								<NavLink
									key={item.key}
									to={item.href}
									end={item.end}
									className={cn(
										"flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium",
										isActive
											? "text-[var(--outreach-accent-ink)]"
											: "text-[var(--outreach-muted)]",
									)}
								>
									<Icon className="size-4" aria-hidden />
									{item.label}
								</NavLink>
							)
						})}
					</nav>
				</div>
			</div>
		</div>
	)
}
