'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/lib/partykit/types'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface ChatPanelProps {
  messages: ChatMessage[]
  onSend: (content: string) => void
}

export function ChatPanel({ messages, onSend }: ChatPanelProps) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    onSend(trimmed)
    setInput('')
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b">
        <span className="text-sm font-semibold">Chat</span>
      </div>
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-1">
          {messages.map(msg => (
            <div key={msg.id} className={`text-sm ${msg.msgType === 'system' ? 'text-muted-foreground italic' : ''}`}>
              {msg.msgType !== 'system' && (
                <span className="font-medium mr-1">{msg.username}:</span>
              )}
              <span>{msg.content}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
      <form onSubmit={handleSend} className="p-3 border-t flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Say something…"
          maxLength={300}
          className="flex-1"
        />
        <Button type="submit" size="sm">Send</Button>
      </form>
    </div>
  )
}
