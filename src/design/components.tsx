import type { ButtonHTMLAttributes, ReactNode } from 'react'
type Variant='primary'|'secondary'|'danger'|'quiet'
export function Button({variant='primary',className='',...props}:{variant?:Variant}&ButtonHTMLAttributes<HTMLButtonElement>){
 return <button className={`${variant} ${className}`} {...props}/>}
export function IconButton({label,...props}:{label:string}&ButtonHTMLAttributes<HTMLButtonElement>){
 return <button className="icon-button" aria-label={label} title={label} {...props}/>}
export function Brand(){return <div className="brand"><span className="mark" aria-hidden="true">P</span><span>personal<span className="muted">inventory</span></span></div>}
export function Spinner({label='Laster'}:{label?:string}){return <span role="status" aria-label={label}><span className="spinner" aria-hidden="true"/></span>}
export function EmptyState({icon,title,children}:{icon:ReactNode;title:string;children?:ReactNode}){
 return <div className="empty">{icon}<b>{title}</b>{children&&<span>{children}</span>}</div>}
