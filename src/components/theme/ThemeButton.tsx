import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react"
import { Link, type LinkProps } from "react-router-dom"
import "./ThemeButton.css"

type ThemeButtonStyle = "primary" | "secondary" | "danger"

type SharedProps = {
  children: ReactNode
  className?: string
  variant?: ThemeButtonStyle
}

type ActionProps = SharedProps &
  Omit<ComponentPropsWithoutRef<"button">, "children" | "className" | "onClick" | "type"> & {
    to?: never
  } & (
    | { type?: "button"; onAction: () => void }
    | { type: "submit"; onAction?: never }
  )

type NavigationProps = SharedProps &
  Omit<LinkProps, "children" | "className" | "onClick"> & {
    onAction?: never
  }

function usePressedAction() {
  const [pressed, setPressed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current)
  }, [])

  function run(action: () => void) {
    if (timer.current !== null) return
    setPressed(true)
    timer.current = setTimeout(() => {
      timer.current = null
      setPressed(false)
      action()
    }, 200)
  }

  return { pressed, run }
}

function buttonClass(variant: ThemeButtonStyle, className: string | undefined, pressed: boolean) {
  return ["theme-button", `theme-button--${variant}`, className, pressed && "is-pressed"].filter(Boolean).join(" ")
}

function ThemeActionButton({ variant = "secondary", className, type = "button", onAction, children, ...props }: ActionProps) {
  const { pressed, run } = usePressedAction()
  const actionRef = useRef(onAction)

  useLayoutEffect(() => {
    actionRef.current = onAction
  }, [onAction])

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (event.defaultPrevented) return
    event.preventDefault()
    const button = event.currentTarget
    const form = button.form
    run(() => {
      if (!button.isConnected || button.disabled) return
      if (type === "submit") {
        if (form && button.form === form) form.requestSubmit(button)
      } else {
        actionRef.current?.()
      }
    })
  }

  return (
    <button {...props} type={type} className={buttonClass(variant, className, pressed)} onClick={handleClick}>
      {children}
    </button>
  )
}

function ThemeNavigationButton({ variant = "secondary", className, children, to, target, download, ...props }: NavigationProps) {
  const { pressed, run } = usePressedAction()
  const replaying = useRef(false)

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (replaying.current) {
      event.stopPropagation()
      return
    }
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || (target && target !== "_self") || download != null) return
    event.preventDefault()
    const link = event.currentTarget
    run(() => {
      if (!link.isConnected) return
      replaying.current = true
      try {
        link.click()
      } finally {
        replaying.current = false
      }
    })
  }

  return (
    <Link {...props} to={to} target={target} download={download}
      className={buttonClass(variant, className, pressed)} onClick={handleClick}>
      {children}
    </Link>
  )
}

export default function ThemeButton(props: ActionProps | NavigationProps) {
  return props.to !== undefined ? <ThemeNavigationButton {...props} /> : <ThemeActionButton {...props} />
}
