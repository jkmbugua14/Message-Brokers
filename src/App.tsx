/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Inbox, 
  Server, 
  Activity, 
  Code, 
  Play, 
  Terminal,
  Cpu,
  Database,
  Layers,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

// Types for our simulation
interface Message {
  id: string;
  content: string;
  timestamp: number;
  status: 'sent' | 'in-transit' | 'received';
}

const JAVA_PRODUCER_CODE = `
@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @PostMapping("/send")
    public ResponseEntity<String> sendMessage(@RequestBody String message) {
        kafkaTemplate.send("my-topic", message);
        return ResponseEntity.ok("Message sent to Kafka");
    }
}`;

const JAVA_CONSUMER_CODE = `
@Service
public class MessageConsumer {

    @KafkaListener(topics = "my-topic", groupId = "group_id")
    public void consume(String message) {
        System.out.println("Consumed message: " + message);
        // Process message logic here
    }
}`;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [activeTab, setActiveTab] = useState<'simulation' | 'code'>('simulation');
  const [isProducing, setIsProducing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll consumer log
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      content: inputValue,
      timestamp: Date.now(),
      status: 'sent',
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsProducing(true);

    // Simulate Kafka transit
    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === newMessage.id ? { ...m, status: 'in-transit' } : m)
      );
      setIsProducing(false);
    }, 800);

    // Simulate Consumer receiving
    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === newMessage.id ? { ...m, status: 'received' } : m)
      );
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-300 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-zinc-900/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Activity className="w-5 h-5 text-black" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-white">KafkaFlow <span className="text-zinc-500 font-normal">Visualizer</span></h1>
          </div>
          
          <nav className="flex bg-zinc-800/50 p-1 rounded-xl border border-zinc-700/50">
            <button 
              onClick={() => setActiveTab('simulation')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'simulation' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Simulation
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'code' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Java Source
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'simulation' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Microservice A: Producer */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Cpu className="w-12 h-12" />
                </div>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Microservice A (Producer)</h2>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                    <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Payload Content</label>
                    <textarea 
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Enter message to publish..."
                      className="w-full bg-transparent border-none focus:ring-0 text-zinc-200 placeholder:text-zinc-700 resize-none h-24 text-sm"
                    />
                  </div>
                  <button 
                    onClick={handleSendMessage}
                    disabled={isProducing}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2 group"
                  >
                    {isProducing ? (
                      <Activity className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    )}
                    Publish to Topic
                  </button>
                </div>
              </div>

              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-mono text-zinc-500">Producer Logs</span>
                </div>
                <div className="space-y-2 font-mono text-[10px]">
                  <div className="text-zinc-600">[INFO] Spring Boot Application started</div>
                  <div className="text-zinc-600">[INFO] Kafka Producer initialized</div>
                  {messages.filter(m => m.status === 'sent').map(m => (
                    <div key={m.id} className="text-emerald-500/80">
                      [INFO] Sent: {m.content.substring(0, 20)}...
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Kafka Broker: The Middleman */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative">
                <div className="flex items-center justify-center gap-3 mb-8">
                  <Layers className="w-6 h-6 text-zinc-400" />
                  <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Kafka Broker</h2>
                </div>

                <div className="relative h-64 w-full bg-zinc-950 rounded-xl border border-zinc-800 flex flex-col items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 opacity-10 pointer-events-none" 
                    style={{ backgroundImage: 'radial-gradient(circle, #3f3f46 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
                  />
                  
                  <div className="z-10 text-center">
                    <div className="text-[10px] font-mono text-zinc-600 mb-2 uppercase tracking-widest">Topic: my-topic</div>
                    <div className="flex gap-1">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-12 border border-zinc-800 rounded bg-zinc-900/50 flex items-center justify-center">
                          <Database className="w-4 h-4 text-zinc-700" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Animated Messages */}
                  <AnimatePresence>
                    {messages.filter(m => m.status === 'in-transit').map((m) => (
                      <motion.div
                        key={m.id}
                        initial={{ x: -150, opacity: 0 }}
                        animate={{ x: 150, opacity: 1 }}
                        exit={{ x: 300, opacity: 0 }}
                        transition={{ duration: 1.2, ease: "easeInOut" }}
                        className="absolute z-20"
                      >
                        <div className="bg-emerald-500/20 border border-emerald-500/50 px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-sm">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                          <span className="text-[10px] font-mono text-emerald-400 truncate max-w-[80px]">{m.content}</span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-center">
                    <div className="text-[10px] text-zinc-500 uppercase mb-1">Partitions</div>
                    <div className="text-lg font-bold text-white">3</div>
                  </div>
                  <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-center">
                    <div className="text-[10px] text-zinc-500 uppercase mb-1">Replication</div>
                    <div className="text-lg font-bold text-white">2</div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex flex-col items-center gap-2">
                <div className="h-8 w-px bg-gradient-to-b from-zinc-800 to-transparent" />
                <div className="text-[10px] font-mono text-zinc-600 uppercase">Zookeeper / KRaft</div>
              </div>
            </div>

            {/* Microservice B: Consumer */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Inbox className="w-12 h-12" />
                </div>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Microservice B (Consumer)</h2>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 h-[280px] flex flex-col">
                    <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Received Messages</label>
                    <div 
                      ref={scrollRef}
                      className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar"
                    >
                      {messages.filter(m => m.status === 'received').length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-zinc-700">
                          <Inbox className="w-8 h-8 mb-2 opacity-20" />
                          <p className="text-xs italic">Waiting for messages...</p>
                        </div>
                      ) : (
                        messages.filter(m => m.status === 'received').map(m => (
                          <motion.div 
                            key={m.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg"
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[10px] font-mono text-blue-400">ID: {m.id}</span>
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            </div>
                            <p className="text-sm text-zinc-300 break-words">{m.content}</p>
                            <div className="mt-2 text-[9px] text-zinc-600 font-mono">
                              Processed at: {new Date(m.timestamp + 2000).toLocaleTimeString()}
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-mono text-zinc-500">Consumer Logs</span>
                </div>
                <div className="space-y-2 font-mono text-[10px]">
                  <div className="text-zinc-600">[INFO] Consumer Group: group_id</div>
                  <div className="text-zinc-600">[INFO] Subscribed to: my-topic</div>
                  {messages.filter(m => m.status === 'received').map(m => (
                    <div key={m.id} className="text-blue-400/80">
                      [INFO] Received & Ack: {m.id}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-5 h-5 text-emerald-500" />
                <h3 className="text-lg font-bold text-white">Producer Implementation</h3>
              </div>
              <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                <div className="bg-zinc-800/50 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400">MessageController.java</span>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  </div>
                </div>
                <pre className="p-6 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                  <code>{JAVA_PRODUCER_CODE}</code>
                </pre>
              </div>
              <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
                <h4 className="text-xs font-bold text-zinc-400 uppercase mb-2">Key Concepts</h4>
                <ul className="text-xs text-zinc-500 space-y-2 list-disc pl-4">
                  <li><span className="text-zinc-300">KafkaTemplate:</span> High-level abstraction for sending messages.</li>
                  <li><span className="text-zinc-300">Topic:</span> The logical name where messages are published.</li>
                  <li><span className="text-zinc-300">Serialization:</span> Converting objects to byte arrays for transit.</li>
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold text-white">Consumer Implementation</h3>
              </div>
              <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                <div className="bg-zinc-800/50 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400">MessageConsumer.java</span>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  </div>
                </div>
                <pre className="p-6 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                  <code>{JAVA_CONSUMER_CODE}</code>
                </pre>
              </div>
              <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
                <h4 className="text-xs font-bold text-zinc-400 uppercase mb-2">Key Concepts</h4>
                <ul className="text-xs text-zinc-500 space-y-2 list-disc pl-4">
                  <li><span className="text-zinc-300">@KafkaListener:</span> Annotation to mark methods as message consumers.</li>
                  <li><span className="text-zinc-300">Group ID:</span> Allows scaling by distributing messages across group members.</li>
                  <li><span className="text-zinc-300">Deserialization:</span> Converting byte arrays back into objects.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer / Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-zinc-800/50 bg-zinc-950/80 backdrop-blur-sm py-2 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Broker: ONLINE</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Zookeeper: ACTIVE</span>
            </div>
          </div>
          <div>
            UPTIME: 00:42:12
          </div>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}} />
    </div>
  );
}
