import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8.2 5.4v13.2L18.6 12z" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function PauseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="7.4" y="5.6" width="3.1" height="12.8" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.5" y="5.6" width="3.1" height="12.8" rx="1.2" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 9.2A7.6 7.6 0 1 1 4.8 15" />
      <path d="M4.3 4.7v4.7h4.7" />
    </Svg>
  )
}

export function SkipIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 5.6v12.8L15.6 12z" fill="currentColor" stroke="none" />
      <path d="M18.4 5.6v12.8" />
    </Svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </Svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.8 6.8h14.4M9.3 6.8V5.1c0-.6.5-1.1 1.1-1.1h3.2c.6 0 1.1.5 1.1 1.1v1.7" />
      <path d="M6.4 6.8l.8 11.4c0 .9.8 1.7 1.7 1.7h6.2c.9 0 1.7-.8 1.7-1.7l.8-11.4" />
      <path d="M10.4 10.4v5.4M13.6 10.4v5.4" />
    </Svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.4 6.4L8.8 12l5.6 5.6" />
    </Svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.6 6.4L15.2 12l-5.6 5.6" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 13.6a7.7 7.7 0 0 0 0-3.2l1.5-1.3-1.6-2.8-1.9.6a7.7 7.7 0 0 0-2.8-1.6L14.2 3h-3.2l-.4 2.3a7.7 7.7 0 0 0-2.8 1.6l-1.9-.6L4.3 9.1l1.5 1.3a7.7 7.7 0 0 0 0 3.2l-1.5 1.3 1.6 2.8 1.9-.6a7.7 7.7 0 0 0 2.8 1.6l.4 2.3h3.2l.4-2.3a7.7 7.7 0 0 0 2.8-1.6l1.9.6 1.6-2.8z" />
    </Svg>
  )
}

export function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 19.5h15" />
      <path d="M7.4 19.5v-6.2M12 19.5V8.1M16.6 19.5v-9" />
    </Svg>
  )
}

export function SoundOnIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.4 9.4h3.1L12 6v12l-4.5-3.4H4.4z" />
      <path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.1 6.8a7.5 7.5 0 0 1 0 10.4" />
    </Svg>
  )
}

export function SoundOffIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.4 9.4h3.1L12 6v12l-4.5-3.4H4.4z" />
      <path d="M16 9.8l4.2 4.4M20.2 9.8L16 14.2" />
    </Svg>
  )
}

export function RainIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7.4 13.2a3.9 3.9 0 1 1 .6-7.8 5 5 0 0 1 9.5 1.2 3.3 3.3 0 0 1-.7 6.6" />
      <path d="M8.7 16.2l-1 2.6M12.4 16.2l-1 2.6M16.1 16.2l-1 2.6" />
    </Svg>
  )
}

export function LeafIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19.6 4.6C12 4.2 5.4 7.7 5.4 14.1c0 2.6 1.9 4.5 4.5 4.5 6.3 0 9.9-6.6 9.7-14z" />
      <path d="M4.4 20c1.9-5 5.1-8.2 9.8-10.4" />
    </Svg>
  )
}

export function FlameIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12.2 3.2c2.7 3.3 5.6 5.6 5.6 9.7a5.8 5.8 0 0 1-11.6 0c0-2.1 1-4 2.6-5.7.3 1.6 1 2.7 2.1 3.3-.2-2.7.1-5.1 1.3-7.3z" />
    </Svg>
  )
}

export function CupIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 8.4h10.4v5.8a5.2 5.2 0 0 1-10.4 0z" />
      <path d="M15.4 9.8h1.9a2.3 2.3 0 0 1 0 4.6h-1.9" />
      <path d="M4 19.4h12.4" />
      <path d="M8 5.6c0-.8.6-1.1.6-1.9M11.3 5.6c0-.8.6-1.1.6-1.9" />
    </Svg>
  )
}

export function WaveIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2.8 13.1c1.8 0 1.8-2.4 3.6-2.4s1.8 2.4 3.6 2.4 1.8-2.4 3.6-2.4 1.8 2.4 3.6 2.4 1.8-2.4 3.6-2.4" />
      <path d="M2.8 17.6c1.8 0 1.8-2.4 3.6-2.4s1.8 2.4 3.6 2.4 1.8-2.4 3.6-2.4 1.8 2.4 3.6 2.4 1.8-2.4 3.6-2.4" opacity=".55" />
    </Svg>
  )
}

export function StreamIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6.6 3.6c0 3 3.1 4 3.1 8.4s-3.1 5.4-3.1 8.4M12 3.6c0 3 3.1 4 3.1 8.4s-3.1 5.4-3.1 8.4M17.4 3.6c0 3 3.1 4 3.1 8.4s-3.1 5.4-3.1 8.4" />
    </Svg>
  )
}

export function PadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="2.2" />
      <path d="M7.6 8.2a6 6 0 0 0 0 7.6M16.4 8.2a6 6 0 0 1 0 7.6M4.6 5.2a10 10 0 0 0 0 13.6M19.4 5.2a10 10 0 0 1 0 13.6" />
    </Svg>
  )
}

export function NoiseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 14.6V9.4M7.4 17V7M10.8 15.8V8.2M14.2 19V5M17.6 15.4V8.6M21 13.4v-2.8" />
    </Svg>
  )
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.2l1.7 4.6 4.6 1.7-4.6 1.7L12 16.8l-1.7-4.6-4.6-1.7 4.6-1.7z" />
      <path d="M17.8 15.4l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" />
    </Svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.4v10.8M7.8 11.2L12 15.4l4.2-4.2" />
      <path d="M4.8 17.2v1.4c0 .6.5 1.1 1.1 1.1h12.2c.6 0 1.1-.5 1.1-1.1v-1.4" />
    </Svg>
  )
}

export function UploadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 15.2V4.4M7.8 8.6L12 4.4l4.2 4.2" />
      <path d="M4.8 17.2v1.4c0 .6.5 1.1 1.1 1.1h12.2c.6 0 1.1-.5 1.1-1.1v-1.4" />
    </Svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.4 12.6l4.1 4.1 9.1-9.4" />
    </Svg>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.6V12l3.1 1.9" />
    </Svg>
  )
}

export function TaskIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9.4 6.4h9.8M9.4 12h9.8M9.4 17.6h9.8" />
      <path d="M5.2 6.2l1 1.1 1.6-1.9M5.2 11.8l1 1.1 1.6-1.9M5.2 17.4l1 1.1 1.6-1.9" />
    </Svg>
  )
}

export function BarsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10v4M8 7.4v9.2M12 4.8v14.4M16 8.6v6.8M20 10.4v3.2" />
    </Svg>
  )
}

export function MarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="11.2" stroke="currentColor" strokeWidth="1" opacity=".35" />
      <path
        d="M16 4.8a11.2 11.2 0 0 1 8.6 18.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
    </svg>
  )
}
