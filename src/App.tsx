/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  PenTool, 
  Sprout, 
  MessageCircle, 
  BookOpen, 
  User,
  Music2,
  Volume2,
  VolumeX,
  Trophy,
  ChevronRight,
  Send,
  Droplets,
  Apple,
  Gamepad2,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  CheckCircle2,
  Plus,
  Minus,
  Navigation as NavIcon,
  Heart,
  Camera,
  Quote,
  X
} from 'lucide-react';

// --- Types ---
type Tab = 'home' | 'game' | 'farm' | 'shop' | 'chat' | 'recipe' | 'info';
type Role = 'leader' | 'member' | null;

interface RankingEntry {
  name: string;
  score: number;
  work: string;
  role: string;
  prize: string;
  leaderCount: number;
  memberCount: number;
}

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  desc: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface Recipe {
  id: number;
  title: string;
  content: string;
}

interface ChatMessage {
  id: number;
  user: string;
  text: string;
  type?: 'text' | 'story';
  storyContent?: string;
  votes?: number;
}

// --- Component Props Types ---
interface ShopTabProps {
  onAddToCart: (p: Product) => void;
  onOpenCart: () => void;
  cartCount: number;
  key?: React.Key;
}

interface HomeTabProps {
  rankings: RankingEntry[];
  onRankingClick: (r: RankingEntry) => void;
  isMusicPlaying: boolean;
  toggleMusic: () => void;
  userName: string;
  setUserName: (n: string) => void;
  onReviewClick: (review: { id: number; title: string; user: string; img: string; story: string }) => void;
  key?: React.Key;
}

interface GameTabProps {
  onComplete: (story: string) => void;
  onShareToChat: (story: string) => void;
  key?: React.Key;
}

interface FarmTabProps {
  mascotName: string;
  setMascotName: (n: string) => void;
  expression: 'neutral' | 'happy' | 'surprised';
  setExpression: (e: 'neutral' | 'happy' | 'surprised') => void;
  key?: React.Key;
}

interface ChatTabProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onVote: (id: number) => void;
  key?: React.Key;
}

interface RecipeTabProps {
  onRecipeClick: (r: Recipe) => void;
  likes: Record<number, number>;
  onLike: (id: number) => void;
  userRecipes: Recipe[];
  onAddRecipe: (r: Recipe) => void;
  key?: React.Key;
}

interface InfoTabProps {
  userName: string;
  points: number;
  works: string[];
  purchaseHistory: string[];
  onOpenCart: () => void;
  profileImg: string;
  onProfileImgChange: (url: string) => void;
  userStats: { leader: number; member: number; awards: number };
  chatMessages: ChatMessage[];
  key?: React.Key;
}

// --- Main App Component ---
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // User Profile
  const [userName, setUserName] = useState('익명농부');
  const [profileImg, setProfileImg] = useState('https://picsum.photos/seed/default_user/400/400');

  // User Stats
  const [points, setPoints] = useState(450);
  const [myWorks, setMyWorks] = useState<string[]>([]);
  const [purchaseHistory, setPurchaseHistory] = useState<string[]>(['못난이 꾸러미 (첫 가입 선물)']);
  const [userStats, setUserStats] = useState({ leader: 0, member: 0, awards: 0 });

  // Rankings (Stateful to respond to actions)
  const [rankings, setRankings] = useState<RankingEntry[]>([
    { name: '숲속토끼', score: 2450, work: '달콤한 흠집 딸기 소설: 겉모습은 상처투성이지만, 속은 그 누구보다 달콤한 딸기들의 숲속 파티 이야기입니다.', role: '팀원', prize: '딸기 1kg', leaderCount: 5, memberCount: 15 },
    { name: '햇살농부', score: 1900, work: '울퉁불퉁 감자의 모험: 흙 속에서 태어난 울퉁불퉁 감자가 세상의 편견을 깨고 최고의 요리가 되는 과정을 담았습니다.', role: '팀장', prize: '구황작물 세트', leaderCount: 12, memberCount: 8 },
    { name: '초록잎', score: 1200, work: '꼬마 당근의 대반전: 작고 꼬아진 당근이 자신의 특별한 모양 덕분에 친구를 구하는 따뜻한 동화입니다.', role: '팀원', prize: '사과즙 1박스', leaderCount: 3, memberCount: 20 },
  ]);

  // Mascot State
  const [mascotName, setMascotName] = useState('감자');
  const [mascotExpression, setMascotExpression] = useState<'neutral' | 'happy' | 'surprised'>('neutral');

  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [address, setAddress] = useState('');

  // Recipes
  const [userRecipes, setUserRecipes] = useState<Recipe[]>([]);

  // Chat/Community State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 3, user: '친절한이웃', text: '못난이 농산물 주스 만들어 보신 분?' },
    { id: 2, user: '상큼이', text: '릴레이 게임 팀장님 힌트 덕분에 우승했어요ㅋㅋ' },
    { id: 1, user: '익명농부', text: '오늘 온 감자 진짜 실해요!' },
  ]);

  // Modals
  const [selectedRank, setSelectedRank] = useState<RankingEntry | null>(null);
  const [selectedReview, setSelectedReview] = useState<{ id: number; title: string; user: string; img: string; story: string } | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeLikes, setRecipeLikes] = useState<Record<number, number>>({});

  const shareToChat = (story: string) => {
    const newMessage: ChatMessage = {
      id: Date.now(),
      user: userName || '익명농부',
      text: '나의 따끈따끈한 못난이 홍보 작품입니다! 🌿',
      type: 'story',
      storyContent: story,
      votes: 0
    };
    setChatMessages(prev => [newMessage, ...prev]);
    setPoints(prev => prev + 100); 
    setUserStats(prev => ({ ...prev, awards: prev.awards + 1 }));
    alert("📢 수다방에 작품을 공유했습니다!\n공유 보너스 +100P와 활동 지수가 상승했습니다.");
    setActiveTab('chat');
  };

  const handleVote = (id: number) => {
    setChatMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, votes: (msg.votes || 0) + 1 } : msg
    ));
    // Simulate ranking update logic based on "awards/votes"
    setRankings(prev => {
      const updated = [...prev];
      // Logic: If user is "me", update score
      // For demo, we just add dummy ranking logic
      return updated.sort((a,b) => b.score - a.score);
    });
  };

  const handleProfileImgChange = (url: string) => {
    setProfileImg(url);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    alert(`🛒 장바구니에 '${product.name}'이(가) 담겼어요!\n정보 탭의 장바구니에서 확인할 수 있습니다.`);
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const checkout = () => {
    if (!address.trim()) {
      alert("배송받으실 주소를 입력해주세요!");
      return;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (total > points) {
      alert("포인트가 부족해요! 게임으로 더 모아보세요.");
      return;
    }
    
    setPoints(prev => prev - total);
    setPurchaseHistory(prev => [...prev, ...cart.map(item => `${item.name} x ${item.quantity}`)]);
    setCart([]);
    setIsCartOpen(false);
    alert("구매가 완료되었습니다! 소중한 농산물을 곧 보내드릴게요.");
  };

  // Interaction Handlers
  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {
          console.log("Audio play blocked by browser");
        });
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const navItems = [
    { id: 'home', icon: Home, label: '홈' },
    { id: 'game', icon: PenTool, label: '게임' },
    { id: 'farm', icon: Sprout, label: '농장' },
    { id: 'shop', icon: ShoppingBag, label: '상점' },
    { id: 'chat', icon: MessageCircle, label: '수다' },
    { id: 'recipe', icon: BookOpen, label: '레시피' },
    { id: 'info', icon: User, label: '정보' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-bg-forest max-w-[500px] mx-auto shadow-2xl relative overflow-x-hidden font-gaegu">
      {/* Background Audio */}
      <audio 
        ref={audioRef} 
        loop 
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
      />

      {/* Main Content Area */}
      <main className="flex-1 bg-warm-paper pb-24 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <HomeTab 
              key="home" 
              rankings={rankings}
              onRankingClick={setSelectedRank} 
              isMusicPlaying={isMusicPlaying} 
              toggleMusic={toggleMusic} 
              userName={userName}
              setUserName={setUserName}
              onReviewClick={setSelectedReview}
            />
          )}
          {activeTab === 'game' && (
            <GameTab 
              key="game" 
              onComplete={(story) => {
                setMyWorks((prev) => [story, ...prev]);
                setPoints(prev => prev + 50);
                setUserStats(prev => ({ ...prev, member: prev.member + 1 }));
              }} 
              onShareToChat={shareToChat}
            />
          )}
          {activeTab === 'farm' && (
            <FarmTab 
              key="farm" 
              mascotName={mascotName}
              setMascotName={setMascotName}
              expression={mascotExpression}
              setExpression={setMascotExpression}
            />
          )}
          {activeTab === 'shop' && (
            <ShopTab 
              key="shop" 
              onAddToCart={addToCart} 
              onOpenCart={() => setIsCartOpen(true)}
              cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
            />
          )}
          {activeTab === 'chat' && (
            <ChatTab 
              key="chat" 
              messages={chatMessages}
              onSendMessage={(text) => setChatMessages(prev => [{ id: Date.now(), user: userName, text }, ...prev])}
              onVote={handleVote}
            />
          )}
          {activeTab === 'recipe' && (
            <RecipeTab 
              key="recipe" 
              onRecipeClick={setSelectedRecipe}
              likes={recipeLikes}
              onLike={(id) => setRecipeLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))}
              userRecipes={userRecipes}
              onAddRecipe={(r) => setUserRecipes(prev => [r, ...prev])}
            />
          )}
          {activeTab === 'info' && (
            <InfoTab 
              key="info" 
              userName={userName}
              points={points} 
              works={myWorks} 
              purchaseHistory={purchaseHistory}
              onOpenCart={() => setIsCartOpen(true)}
              profileImg={profileImg}
              onProfileImgChange={handleProfileImgChange}
              userStats={userStats}
              chatMessages={chatMessages}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Cart Drawer/Modal */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-[500px] bg-warm-paper rounded-t-[40px] shadow-2xl p-8 max-h-[85vh] overflow-y-auto border-t-4 border-forest-green"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-4xl font-bold text-forest-green flex items-center gap-3">
                  <ShoppingCart size={32} /> 장바구니
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="text-neutral-400 p-2">
                  <Plus size={32} className="rotate-45" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-3xl text-neutral-400 italic">바구니가 비어있어요...</p>
                  <p className="text-2xl mt-2 text-neutral-300">맛있는 못난이들을 담아보세요!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.map(item => (
                    <div key={item.id} className="card flex gap-4 p-4 items-center">
                      <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                      <div className="flex-1">
                        <h4 className="text-2xl font-bold">{item.name}</h4>
                        <p className="text-xl text-point-orange font-bold font-mono">{item.price}P</p>
                        <div className="flex items-center gap-4 mt-2">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-1 bg-neutral-100 rounded-lg"><Minus size={18} /></button>
                          <span className="text-2xl font-bold w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-1 bg-neutral-100 rounded-lg"><Plus size={18} /></button>
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="text-red-400 p-2">
                        <Trash2 size={24} />
                      </button>
                    </div>
                  ))}

                    <div className="border-t-2 border-dashed border-soft-wood pt-6 mt-6">
                      <div className="mb-6">
                        <label className="block text-xl font-bold text-forest-green mb-2">🚚 배송 주소</label>
                        <input 
                          type="text" 
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="농산물을 배송받을 주소를 입력해주세요."
                          className="w-full p-4 border-2 border-neutral-100 rounded-2xl text-xl focus:border-forest-green outline-none"
                        />
                      </div>
                      <div className="flex justify-between items-center mb-6">
                      <span className="text-2xl text-neutral-500">총 결제 포인트</span>
                      <span className="text-4xl font-bold text-point-orange">
                        {cart.reduce((s, i) => s + (i.price * i.quantity), 0)}P
                      </span>
                    </div>
                    <button 
                      onClick={checkout}
                      className="w-full py-5 bg-forest-green text-white text-3xl font-bold rounded-3xl shadow-lg btn-pencil"
                    >
                      숲속 배송 주문하기
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {selectedReview && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-xl"
            >
              <img src={selectedReview.img} alt={selectedReview.title} className="w-full h-48 object-cover rounded-2xl mb-4" />
              <h2 className="text-3xl font-bold text-forest-green mb-2">{selectedReview.title}</h2>
              <p className="text-xl text-neutral-400 mb-4">By. {selectedReview.user}</p>
              <div className="bg-neutral-50 p-4 rounded-xl text-xl leading-relaxed text-gray-700 min-h-[100px]">
                {selectedReview.story}
              </div>
              <button 
                onClick={() => setSelectedReview(null)}
                className="w-full mt-8 py-3 bg-forest-green text-white text-2xl rounded-2xl hover:bg-forest-green/90 transition-colors"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Recipe Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-xl overflow-y-auto max-h-[80vh]"
            >
              <h2 className="text-4xl font-bold text-forest-green mb-4">{selectedRecipe.title}</h2>
              <div className="text-2xl leading-relaxed text-gray-700 whitespace-pre-wrap mb-6">
                {selectedRecipe.content}
                {"\n\n조리 시간: 20분\n난이도: 쉬움\n\n이 레시피는 못난이 농산물을 활용해 지구를 지키는 가장 맛있는 방법입니다!"}
              </div>
              <div className="flex items-center gap-2 mb-6">
                <button 
                  onClick={() => {
                    const id = selectedRecipe.id;
                    setRecipeLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
                  }}
                  className="flex items-center gap-2 px-6 py-2 bg-pink-50 text-pink-500 rounded-full border border-pink-100 font-bold text-xl"
                >
                  ❤️ 공감 {recipeLikes[selectedRecipe.id] || 0}
                </button>
              </div>
              <button 
                onClick={() => setSelectedRecipe(null)}
                className="w-full py-3 bg-forest-green text-white text-2xl rounded-2xl hover:bg-forest-green/90 transition-colors"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rank Modal */}
      <AnimatePresence>
        {selectedRank && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl border-4 border-forest-green"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-forest-green/10 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-forest-green">
                  <User size={40} className="text-forest-green" />
                </div>
                <h2 className="text-4xl font-bold text-forest-green">{selectedRank.name}</h2>
                <p className="text-xl text-neutral-400">명예 농부 등급</p>
              </div>

              <div className="space-y-4 text-2xl font-medium">
                <div className="p-4 bg-neutral-50 rounded-2xl">
                  <p className="text-sm text-neutral-400 mb-1">활동 내역</p>
                  <p className="text-forest-green">👑 팀장: {selectedRank.leaderCount}회 / 👤 팀원: {selectedRank.memberCount}회</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-2xl">
                  <p className="text-sm text-neutral-400 mb-1">대표 참여 작품</p>
                  <p className="text-gray-700 italic">"{selectedRank.work.split(':')[0]}"</p>
                </div>
                <div className="p-4 bg-green-50 rounded-2xl">
                  <p className="text-sm text-neutral-400 mb-1">주요 수상 리워드</p>
                  <p className="text-gray-700">🎁 {selectedRank.prize}</p>
                </div>
              </div>

              <button 
                onClick={() => setSelectedRank(null)}
                className="w-full mt-8 py-4 bg-forest-green text-white text-2xl rounded-2xl font-bold hover:brightness-110 active:scale-95 transition-all"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] h-20 bg-white border-t border-neutral-100 flex items-center justify-around z-40 px-2 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as Tab)}
            className={`flex flex-col items-center justify-center transition-all duration-300 w-12 h-12 rounded-xl ${
              activeTab === item.id ? 'text-forest-green bg-neutral-50 scale-110' : 'text-neutral-400'
            }`}
          >
            <item.icon size={24} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            <span className="text-sm mt-1 font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// --- Component Props Types ---
interface HomeTabProps {
  onRankingClick: (r: RankingEntry) => void;
  isMusicPlaying: boolean;
  toggleMusic: () => void;
  key?: React.Key;
}

interface GameTabProps {
  onComplete: (story: string) => void;
  key?: React.Key;
}

interface InfoTabProps {
  points: number;
  works: string[];
  key?: React.Key;
}

// --- Tab Components ---

function HomeTab({ 
  onRankingClick, 
  isMusicPlaying, 
  toggleMusic,
  userName,
  setUserName,
  onReviewClick,
  rankings
}: HomeTabProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 relative min-h-full"
    >
      {/* Decorative Leaves */}
      <div className="absolute top-10 -left-4 text-forest-green/20 floating pointer-events-none">
        <NavIcon size={40} className="rotate-45" />
      </div>
      <div className="absolute top-40 -right-4 text-forest-green/20 floating pointer-events-none" style={{ animationDelay: '1s' }}>
        <NavIcon size={32} className="-rotate-90" />
      </div>

      <header className="text-center py-8 mb-4">
        <div className="inline-block bg-white/50 backdrop-blur-sm px-6 py-2 rounded-full mb-4 border border-forest-green/10">
          <p className="text-xl text-forest-green font-bold">🌿 숲속의 작은 쉼터</p>
        </div>
        <h1 className="text-6xl font-bold text-forest-green mb-2 tracking-tight drop-shadow-sm">Little Forest</h1>
        <p className="text-2xl text-neutral-500 italic">못생겨도 괜찮아, 마음이 예쁘니까</p>
      </header>

      {/* Name Input for Participation */}
      <div className="card mb-8 p-6 border-2 border-forest-green/10 bg-white/60">
        <label className="block text-2xl font-bold text-forest-green mb-3">👤 숲속 닉네임 설정</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="참여할 이름을 입력해주세요"
            className="flex-1 p-4 border-2 border-dashed border-soft-wood rounded-2xl text-2xl bg-white outline-none focus:border-forest-green transition-all"
          />
        </div>
      </div>

      <div className="card shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-white to-orange-50/30 mb-10">
        <button 
          onClick={toggleMusic}
          className="w-full py-5 border-2 border-forest-green rounded-2xl flex items-center justify-center gap-3 text-2xl text-forest-green hover:bg-forest-green/5 transition-colors btn-pencil"
        >
          {isMusicPlaying ? <Volume2 /> : <VolumeX />}
          {isMusicPlaying ? "숲속의 소리 끄기" : "숲속의 소리 켜기"}
        </button>
        
        <div className="mt-8 border-t-2 border-dashed border-soft-wood pt-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-100 rounded-full">
              <Music2 size={24} className="text-point-orange" />
            </div>
            <h3 className="text-3xl font-bold text-forest-green">우리의 이야기</h3>
          </div>
          <p className="text-2xl leading-relaxed text-gray-700 font-medium">
            못생긴 모양 때문에 외면받는 채소와 과일들에게 새로운 이름을 지어주세요. 5명의 친구들이 모여 완성하는 릴레이 홍보글이 우리 농촌에 큰 힘이 됩니다!
          </p>
        </div>
      </div>

      {/* Real Received Gallery */}
      <div className="mb-10 overflow-hidden">
        <h3 className="text-3xl font-bold text-forest-green mb-4 px-2">📸 행복한 농부들</h3>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide px-2">
          {[
            { id: 1, title: '포실포실 감자', user: '감자왕', img: 'https://cdn-icons-png.flaticon.com/512/1041/1041920.png', story: '이렇게 못생긴 감자가 정말 맛있을까 걱정했는데, 구워보니 정말 고소했어요! 감사합니다!' },
            { id: 2, title: '상처 입은 사과', user: '사과돌이', img: 'https://cdn-icons-png.flaticon.com/512/415/415733.png', story: '주스용으로 샀는데 그냥 먹어도 꿀맛이에요. 흠집은 사랑입니다.' },
            { id: 3, title: '심하게 꼬인 당근', user: '토끼파', img: 'https://cdn-icons-png.flaticon.com/512/3228/3228809.png', story: '다리가 세 개인 당근이 왔어요! 아이들이 너무 재밌어하고 맛도 진해요.' },
            { id: 4, title: '못난이 귤', user: '귤 조아', img: 'https://cdn-icons-png.flaticon.com/512/612/612629.png', story: '껍질이 조금 이상해도 속은 정말 알차고 맛있어요!' },
            { id: 5, title: '화난 자몽', user: '자몽이', img: 'https://cdn-icons-png.flaticon.com/512/3137/3137021.png', story: '자몽이 너무 커서 놀랐어요! 하지만 과즙은 정말 풍부합니다.' },
          ].map(item => (
            <motion.div 
              key={item.id} 
              whileTap={{ scale: 0.9 }}
              onClick={() => onReviewClick(item)}
              className="flex-shrink-0 cursor-pointer"
            >
              <div className="w-20 h-20 rounded-full border-4 border-white shadow-md bg-orange-50 flex items-center justify-center overflow-hidden ring-2 ring-forest-green/10">
                <img 
                  src={item.img} 
                  alt={item.user} 
                  className="w-14 h-14 object-contain" 
                  referrerPolicy="no-referrer" 
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mb-12">
        <div className="flex items-center gap-3 mb-8 px-2">
          <Trophy size={36} className="text-yellow-500" />
          <div>
            <h3 className="text-4xl font-bold text-forest-green">명예의 전당</h3>
            <p className="text-xl text-neutral-400 font-medium italic">이달의 우수 홍보 요정들을 소개합니다</p>
          </div>
        </div>
        
        <div className="space-y-8">
          {rankings.slice(0, 3).map((rank, i) => (
            <motion.div 
              key={rank.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              onClick={() => onRankingClick(rank)}
              className={`relative card p-0 border-4 overflow-hidden cursor-pointer group transition-all duration-300 ${
                i === 0 ? 'border-yellow-400 scale-105 z-10 shadow-2xl' : 'border-forest-green/20 hover:border-forest-green shadow-lg'
              }`}
            >
              {/* Rank Badge */}
              <div className={`absolute top-0 left-0 w-20 h-20 flex items-center justify-center text-4xl font-black italic text-white z-20 ${
                i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-neutral-400' : 'bg-amber-700'
              } rounded-br-3xl shadow-md`}>
                {i + 1}
              </div>

              {/* Decorative Background */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-forest-green/5 rounded-full group-hover:bg-forest-green/10 transition-colors pointer-events-none" />

              <div className="p-8 pt-10">
                <div className="flex justify-between items-end mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-forest-green/10 rounded-full flex items-center justify-center border-2 border-forest-green/20">
                      <User size={32} className="text-forest-green" />
                    </div>
                    <div>
                      <span className="text-4xl font-bold text-neutral-800 flex items-center gap-2">
                        {rank.name}
                        {i === 0 && <span className="text-2xl animate-bounce">👑</span>}
                      </span>
                      <p className="text-xl font-bold text-forest-green">
                        역할: <span className="bg-forest-green/10 px-2 py-0.5 rounded-lg">{rank.role}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-point-orange font-mono block leading-none">{rank.score.toLocaleString()}P</span>
                    <span className="text-sm text-neutral-400 font-bold">활동 누적 점수</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="p-5 bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-100 italic text-2xl text-neutral-600 leading-relaxed shadow-inner">
                     <span className="text-forest-green font-bold not-italic block mb-2 text-sm uppercase tracking-wider">주요 참여 작품 🖋️</span>
                     "{rank.work.split(':')[0]}"
                  </div>
                  <div className="flex items-center justify-between p-4 bg-orange-50 rounded-2xl border border-orange-100">
                    <div className="flex items-center gap-3 text-2xl font-bold text-gray-700">
                      <span className="bg-point-orange text-white px-3 py-1 rounded-xl text-lg shadow-sm">REWARD</span>
                      🎁 {rank.prize}
                    </div>
                    <ChevronRight className="text-point-orange group-hover:translate-x-2 transition-transform" size={24} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 p-6 bg-forest-green text-white rounded-[32px] text-center shadow-lg hover:brightness-110 transition-all cursor-pointer">
          <p className="text-2xl font-bold">당신도 명예의 전당에 오를 수 있어요!</p>
          <p className="text-lg text-white/70 italic mt-1">릴레이 게임에 참여하고 리워드를 획득하세요 🍃</p>
        </div>
      </div>
      <div className="h-10" />
    </motion.div>
  );
}

function ShopTab({ onAddToCart, onOpenCart, cartCount }: ShopTabProps) {
  const products: Product[] = [
    { 
      id: 1, 
      name: '심하게 꼬인 삼형제 당근', 
      price: 100, 
      image: '', 
      desc: '땅속 깊은 곳에서 서로를 너무 아낀 나머지 꼭 껴안은 채 자라난 당근 삼형제입니다. 겉모습은 조금 꼬여 있을지 몰라도, 그 어떤 당근보다 단단하고 설탕처럼 달콤한 육질을 자랑합니다. 주스로 갈아 마셔도, 요리에 넣어 식감을 살려도 최고인 농부의 자부심이 담긴 당근입니다.' 
    },
    { 
      id: 2, 
      name: '벌레도 반한 꿀 한입 사과', 
      price: 150, 
      image: '', 
      desc: '농약 한 방울 없이 자란 사과는 벌레들이 먼저 알아봅니다. 벌레가 살짝 맛을 보았다는 건 그만큼 달콤하고 건강하다는 증거죠. 껍질째 깎아 먹으면 일반 사과보다 훨씬 진한 풍미가 입안 가득 퍼집니다. 벌레의 선택을 받은, 숲속에서 가장 정직하게 자란 보물 같은 사과를 만나보세요.' 
    },
    { 
      id: 3, 
      name: '울퉁불퉁 대지의 감자', 
      price: 80, 
      image: '', 
      desc: '정형화된 모양은 아니지만, 땅의 기운을 그대로 머금어 울퉁불퉁 힘차게 자라난 감자입니다. 쪄먹으면 포슬포슬한 분이 일반 감자의 두 배로 올라오고, 구워 먹으면 고소한 맛이 일품입니다. 모양이 고르지 않아 깎기는 조금 번거롭지만, 그 수고로움이 잊힐 만큼 깊은 대지의 맛을 선사합니다.' 
    },
    { 
      id: 4, 
      name: '숲속 친구들의 못난이 꾸러미', 
      price: 300, 
      image: '', 
      desc: '이것저것 다 맛보고 싶은 당신을 위한 숲속 마을의 특제 세트! 당근, 감자, 사과 등 그날 수확한 아이들 중 가장 독특하고 매력적인 친구들을 엄선해 한 상자에 가득 담았습니다. 무엇이 들어있을지 설레는 마음으로 박스를 열어보세요. 가성비는 물론, 환경을 생각하는 따뜻한 마음까지 함께 배송됩니다.' 
    },
    { 
      id: 5, 
      name: '왕 흠집 나주 명품 배', 
      price: 200, 
      image: '', 
      desc: '바람과 비를 견디며 자라느라 껍질에는 큼직한 훈장이 새겨졌습니다. 하지만 그 두껍고 거친 껍질 안에는 나주 배 특유의 아삭한 식감과 시원한 과즙이 완벽하게 보존되어 있습니다. 껍질만 깎아내면 시중에 파는 백화점 납품용 배와 비교해도 손색없는 당도를 자랑하는, 실속파를 위한 최고의 선택입니다.' 
    },
    { 
      id: 6, 
      name: '반전 매력 점박이 귤', 
      price: 120, 
      image: '', 
      desc: '반짝거리는 왁스 코팅은 없지만, 자연의 비바람이 만든 점박이 무늬가 정겨운 귤입니다. 껍질은 얇고 속살은 터질 듯 꽉 차 있어 손에 쥐는 순간 묵직함이 느껴집니다. 새콤달콤한 황금 비율의 맛은 물론, 비타민 C가 듬뿍 들어있어 환절기 건강 지킴이로 딱입니다. 외모보다 내면을 사랑하는 미식가들에게 강력 추천합니다.' 
    }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
      <header className="flex justify-between items-center mb-10 pt-4 px-2">
        <div>
          <h1 className="text-6xl font-bold text-forest-green drop-shadow-sm">숲속 상점</h1>
          <p className="text-2xl text-neutral-500 italic font-medium">✨ 사진 대신 오직 정성 어린 설명으로 유혹합니다</p>
        </div>
        <button 
          onClick={onOpenCart}
          className="relative p-4 bg-white rounded-2xl shadow-md border-2 border-forest-green/20 btn-pencil"
        >
          <ShoppingCart size={32} className="text-forest-green" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-point-orange text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-xl ring-4 ring-bg-forest">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      <div className="space-y-6 pb-12">
        {products.map(p => (
          <motion.div 
            key={p.id} 
            whileHover={{ scale: 1.02 }}
            className="card p-8 flex flex-col bg-white border-2 border-soft-wood/30 shadow-lg relative overflow-hidden group transition-all"
          >
            {/* Decorative Icon */}
            <div className="absolute -top-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <ShoppingBag size={120} />
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-start justify-between mb-4">
                <h4 className="text-4xl font-bold text-neutral-800 leading-tight">
                  <span className="text-point-orange mr-2">✦</span>
                  {p.name}
                </h4>
                <div className="bg-orange-100 text-point-orange px-3 py-1 rounded-full font-bold text-lg whitespace-nowrap">
                  한정 수량
                </div>
              </div>
              
              <div className="bg-neutral-50/50 p-6 rounded-3xl border-2 border-dashed border-neutral-100 mb-6 flex-1">
                <p className="text-2xl text-neutral-600 leading-relaxed italic">
                  "{p.desc}"
                </p>
              </div>

              <div className="flex items-center justify-between mt-auto pt-6 border-t border-soft-wood/20">
                <div className="flex flex-col">
                  <span className="text-sm text-neutral-400 font-bold uppercase tracking-widest">Forest Price</span>
                  <span className="text-5xl font-black text-point-orange font-mono">
                    {p.price}<span className="text-2xl ml-1">P</span>
                  </span>
                </div>
                <button 
                  onClick={() => onAddToCart(p)}
                  className="bg-forest-green text-white px-8 py-4 rounded-2xl text-2xl font-bold flex items-center gap-3 shadow-md hover:bg-forest-green/90 active:scale-95 transition-all btn-pencil"
                >
                  담기 <Plus size={24} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="text-center py-10 opacity-50 italic text-xl">
        사진이 없어도 전해지는 진심, 건강한 소비의 시작입니다 🍃
      </div>
    </motion.div>
  );
}

function GameTab({ onComplete, onShareToChat }: GameTabProps) {
  const [role, setRole] = useState<Role>(null);
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'result'>('setup');
  const [gameStep, setGameStep] = useState(1);
  const [fullStory, setFullStory] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('');
  const [inputValue, setInputValue] = useState('');

  const emojiOptions = [['🥕','🌽'],['🍎','🍐'],['🥔','🍠']][Math.floor(Math.random()*3)];

  const simulateTurns = () => {
    if (gameStep === 3) return;

    if (gameStep < 6) {
      setTimeout(() => {
        const parts = ["울퉁불퉁 감자는 ", "맛이 정말 훌륭해요! ", "", "함께 구워먹으면 ", "최고의 한끼가 되죠. "];
        setFullStory(prev => prev + parts[gameStep-1]);
        setGameStep(prev => prev + 1);
      }, 1200);
    } else {
      setGameState('result');
    }
  };

  useEffect(() => {
    if (gameState === 'playing') {
      simulateTurns();
    }
  }, [gameState, gameStep]);

  const handleSubmitPart = () => {
    if (role === 'member' && !selectedEmoji) return alert("이모지를 선택해주세요!");
    if (!inputValue) return alert("내용을 입력해주세요!");

    const newPart = (role === 'member' ? selectedEmoji + " " : "") + inputValue + " ";
    setFullStory(prev => prev + newPart);
    setGameStep(prev => prev + 1);
    setInputValue('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="p-6"
    >
      <header className="text-center py-6">
        <h1 className="text-5xl font-bold text-forest-green">✍️ 릴레이 홍보관</h1>
      </header>

      {gameState === 'setup' && (
        <div className="card shadow-lg p-8">
          <h4 className="text-3xl text-center mb-8 font-bold text-neutral-600">나의 역할을 선택해주세요</h4>
          <div className="flex gap-4 mb-6">
            <button 
              onClick={() => setRole('leader')}
              className={`flex-1 py-5 rounded-2xl text-2xl font-bold border-2 transition-all ${
                role === 'leader' ? 'bg-forest-green text-white border-forest-green' : 'border-forest-green text-forest-green'
              }`}
            >
              👑 팀장
            </button>
            <button 
              onClick={() => setRole('member')}
              className={`flex-1 py-5 rounded-2xl text-2xl font-bold border-2 transition-all ${
                role === 'member' ? 'bg-forest-green text-white border-forest-green' : 'border-forest-green text-forest-green'
              }`}
            >
              👤 팀원
            </button>
          </div>
          
          <AnimatePresence>
            {role && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <p className="text-xl text-neutral-500 text-center mb-6 px-4">
                  {role === 'leader' 
                    ? "팀장은 팀원들이 글을 쓸 때 따뜻한 힌트를 주고 방향을 잡아줄 수 있습니다." 
                    : "팀원은 주어진 이모지 중 하나를 골라 이야기의 흐름을 이어가야 합니다."}
                </p>
                <button 
                  onClick={() => setGameState('playing')}
                  className="w-full py-5 bg-point-orange text-white text-3xl font-bold rounded-2xl shadow-md hover:scale-[1.02] active:scale-[0.98] transition-transform"
                >
                  게임 시작
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="space-y-6">
          <div className="card bg-orange-100 border-2 border-orange-200 p-6 relative overflow-hidden">
            {/* Game Progress steps */}
            <div className="flex justify-between mb-6 relative">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-orange-200 -translate-y-1/2 z-0" />
              {[1, 2, 3, 4, 5].map(s => (
                <div 
                  key={s} 
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl border-2 transition-all ${
                    gameStep >= s ? 'bg-point-orange text-white border-point-orange scale-110 shadow-md' : 'bg-white text-orange-200 border-orange-100'
                  }`}
                >
                  {s}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Gamepad2 className="text-point-orange animate-bounce" />
              <p className="text-2xl font-bold text-point-orange">
                {gameStep === 3 ? "🌟 나의 차례입니다! (3/5)" : `${gameStep}번 팀원이 작성 중...`}
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm p-8 rounded-3xl min-h-[160px] text-2xl leading-relaxed shadow-inner border-2 border-dashed border-orange-200 italic text-gray-700">
              <div className="absolute top-2 right-4 text-orange-200">
                <Quote size={40} />
              </div>
              {fullStory || "첫 번째 농부님이 이야기를 시작하고 있어요..."}
              {gameStep < 3 && <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>...</motion.span>}
            </div>
          </div>

          {gameStep === 3 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card border-2 border-forest-green bg-white shadow-xl"
            >
              {role === 'member' && (
                <>
                  <p className="text-xl text-neutral-600 mb-4">이모지를 선택해주세요:</p>
                  <div className="flex gap-4 justify-center mb-6">
                    {emojiOptions.map(e => (
                      <button 
                        key={e}
                        onClick={() => setSelectedEmoji(e)}
                        className={`text-4xl p-4 rounded-2xl border-2 transition-all ${
                          selectedEmoji === e ? 'bg-orange-50 border-point-orange' : 'bg-white border-neutral-100 hover:border-neutral-200'
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </>
              )}
              
              <textarea 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={role === 'leader' ? "팀원들에게 남길 따뜻한 응원이나 힌트를 적어주세요." : "이전 이야기를 이어받아 내용을 채워주세요."}
                className="w-full h-32 text-2xl p-4 border-2 border-neutral-100 rounded-2xl focus:border-forest-green outline-none transition-colors"
              />
              <button 
                onClick={handleSubmitPart}
                className="w-full mt-4 py-4 bg-forest-green text-white text-2xl font-bold rounded-2xl flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-95"
              >
                제출하기 <Send size={20} />
              </button>
            </motion.div>
          )}
        </div>
      )}

      {gameState === 'result' && (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="card text-center py-10"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="text-forest-green" size={40} />
          </div>
          <h2 className="text-4xl font-bold text-forest-green mb-4">참여 완료!</h2>
          <p className="text-2xl text-neutral-600 mb-8 px-4">당신의 소중한 이야기 덕분이 못난이 농산물들이 더 빛나게 되었어요.</p>
          <div className="bg-neutral-50 p-6 rounded-2xl text-2xl italic text-gray-700 mb-8 text-left leading-relaxed">
            "{fullStory}"
          </div>
          
          <div className="space-y-4">
            <button 
              onClick={() => {
                onComplete(fullStory);
                alert("내 정보의 참여록에 저장되었습니다.");
              }}
              className="w-full py-4 border-2 border-forest-green text-forest-green text-2xl rounded-2xl font-bold hover:bg-forest-green/5"
            >
              내 참여록에 저장
            </button>
            <button 
              onClick={() => onShareToChat(fullStory)}
              className="w-full py-4 bg-forest-green text-white text-2xl rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2"
            >
              수다방에 공유하기 <MessageCircle size={20} />
            </button>
            <button 
              onClick={() => { setGameState('setup'); setRole(null); setGameStep(1); setFullStory(''); }}
              className="text-xl text-neutral-400 mt-4 underline"
            >
              처음으로 돌아가기
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function FarmTab({ mascotName, setMascotName, expression, setExpression }: FarmTabProps) {
  const [msg, setMsg] = useState(`${mascotName}가 당신을 기다려요!`);
  const [action, setAction] = useState(false);

  const comfortMessages = [
    "당신은 충분히 멋진 사람이에요.",
    "상처가 있어도 당신의 가치는 변하지 않아요.",
    "오늘 하루도 정말 고생 많았어요. 숲이 당신을 응원해요.",
    "모양은 조금 달라도 우리는 모두 하나뿐인 소중한 존재예요.",
    "가끔은 쉬어가도 괜찮아요. 숲의 소리를 들어보세요."
  ];

  const farmAction = (type: string, message: string, exp: 'happy' | 'surprised') => {
    setMsg(message);
    setExpression(exp);
    setAction(true);
    setTimeout(() => {
      setAction(false);
      setExpression('neutral');
    }, 1500);
  };

  const handleMascotClick = () => {
    const randomMsg = comfortMessages[Math.floor(Math.random() * comfortMessages.length)];
    setMsg(randomMsg);
    setExpression('happy');
    setAction(true);
    setTimeout(() => {
      setAction(false);
      setExpression('neutral');
    }, 3000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
      <header className="text-center py-6">
        <h1 className="text-5xl font-bold text-forest-green">🌱 비밀 농장</h1>
      </header>

      {/* Nickname Input */}
      <div className="card mb-6 p-4">
        <label className="block text-xl font-bold text-neutral-500 mb-2">친구의 별명을 지어주세요</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={mascotName}
            onChange={(e) => setMascotName(e.target.value)}
            className="flex-1 p-3 border-2 border-dashed border-soft-wood rounded-xl text-2xl outline-none focus:border-forest-green"
          />
        </div>
      </div>

      <div className="relative h-64 flex items-center justify-center mb-10 cursor-pointer" onClick={handleMascotClick}>
        <motion.div 
          animate={action ? { scale: 1.1, rotate: [0, 5, -5, 0] } : { scale: 1, rotate: 0 }}
          className="w-56 h-48 bg-[#e0b47a] rounded-[60%_40%_70%_30%_/_50%_60%_40%_50%] relative shadow-inner flex flex-col items-center justify-center pt-8"
        >
          {/* Eyes */}
          <div className="flex gap-10">
            <div className={`w-4 h-4 bg-[#333] rounded-full transition-all duration-300 ${expression === 'surprised' ? 'h-6 w-6' : ''}`} />
            <div className={`w-4 h-4 bg-[#333] rounded-full transition-all duration-300 ${expression === 'surprised' ? 'h-6 w-6' : ''}`} />
          </div>
          
          {/* Mouth */}
          <div className={`mt-4 w-12 h-6 border-b-4 border-[#333] transition-all duration-300 ${
            expression === 'happy' ? 'rounded-b-full border-t-0' : 
            expression === 'surprised' ? 'w-8 h-8 rounded-full border-4' : 
            'w-8 h-1 rounded-none border-b-2'
          }`} />
          
          {/* Blush */}
          <div className="absolute top-[45%] left-[15%] w-8 h-4 bg-red-400/30 blur-md rounded-full" />
          <div className="absolute top-[45%] right-[15%] w-8 h-4 bg-red-400/30 blur-md rounded-full" />
          
          <div className="absolute -top-6 bg-white px-4 py-2 rounded-full shadow-sm border border-soft-wood">
            <p className="text-2xl font-bold text-forest-green">{mascotName}</p>
          </div>
        </motion.div>
        
        <p className="absolute bottom-[-20px] text-xl text-neutral-400 italic">농산물을 눌러 마음을 전해보세요</p>
      </div>

      <div className="card text-center py-8 min-h-[140px] flex flex-col justify-center bg-white/80">
        <AnimatePresence mode="wait">
          <motion.p 
            key={msg}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-3xl font-bold text-forest-green leading-snug"
          >
            {msg}
          </motion.p>
        </AnimatePresence>
        
        <div className="grid grid-cols-3 gap-4 mt-8">
          <button onClick={() => farmAction('물', '쑥쑥 자라나요! 💦', 'happy')} className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
            <Droplets size={32} />
            <span className="text-xl font-bold">물주기</span>
          </button>
          <button onClick={() => farmAction('밥', '냠냠 맛있어요! 🍎', 'happy')} className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-red-100 bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
            <Apple size={32} />
            <span className="text-xl font-bold">밥주기</span>
          </button>
          <button onClick={() => farmAction('놀이', '꺄악! 깜짝이야! ⚽', 'surprised')} className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-orange-100 bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors">
            <Gamepad2 size={32} />
            <span className="text-xl font-bold">놀아주기</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ChatTab({ messages, onSendMessage, onVote }: ChatTabProps) {
  const [input, setInput] = useState('');

  const sendChat = () => {
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
      <div className="mb-6">
        <button 
          onClick={() => window.open('https://www.motnany.com/')}
          className="w-full py-5 bg-point-orange text-white text-3xl font-bold rounded-2xl shadow-lg flex items-center justify-center gap-3"
        >
          🤝 못난 친구들 만나러 가기
        </button>
      </div>

      <div className="card border-2 border-forest-green/20 mb-8">
        <div className="flex gap-3 mb-6">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendChat()}
            placeholder="함께 이야기를 나눠요"
            className="flex-1 p-4 border-2 border-neutral-100 rounded-2xl text-2xl outline-none focus:border-forest-green"
          />
          <button 
            onClick={sendChat}
            className="px-6 bg-forest-green text-white rounded-2xl font-bold text-2xl"
          >
            전송
          </button>
        </div>

        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
          {messages.map((m) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={m.id} 
              className={`p-5 rounded-3xl text-2xl border ${m.type === 'story' ? 'bg-orange-50 border-orange-200' : 'bg-neutral-50 border-neutral-100'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <b className={`block text-xl ${m.user === '나' || m.user === '익명농부' ? 'text-forest-green' : 'text-neutral-400'}`}>{m.user}</b>
                {m.type === 'story' && (
                  <button 
                    onClick={() => onVote(m.id)}
                    className="flex items-center gap-1 bg-white px-3 py-1 rounded-full border border-orange-200 text-point-orange font-bold text-lg hover:bg-orange-100 transition-colors"
                  >
                    ❤️ {m.votes || 0}
                  </button>
                )}
              </div>
              
              {m.type === 'story' ? (
                <div className="space-y-3">
                  <p className="text-xl text-neutral-500 font-bold">📢 못난이 홍보 릴레이 작품</p>
                  <div className="p-4 bg-white rounded-2xl border border-dashed border-orange-200 italic leading-relaxed">
                    "{m.storyContent}"
                  </div>
                  <p className="text-sm text-neutral-400">투표가 많아지면 명예의 전당에 오를 수 있어요!</p>
                </div>
              ) : (
                <div className="leading-relaxed">
                  {m.text}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
      <div className="h-10" />
    </motion.div>
  );
}

function RecipeTab({ onRecipeClick, likes, onLike, userRecipes, onAddRecipe }: RecipeTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const recipes: Recipe[] = [
    { id: 1, title: '못난이 사과 잼', content: '1. 사과를 잘게 썹니다.\n2. 설탕과 1:1 비율로 섞습니다.\n3. 중불에서 저어가며 졸입니다.\n4. 레몬즙을 살짝 추가하면 완성!' },
    { id: 2, title: '꼬마 당근 구이', content: '1. 당근을 깨끗이 씻습니다.\n2. 올리브유와 소금, 후추를 뿌립니다.\n3. 에어프라이어 180도에서 15분!\n4. 올리고당을 살짝 바르면 아이들도 좋아해요.' },
    { id: 3, title: '못 생겨도 맛있는 감자전', content: '1. 감자를 강판에 갈아 전분기를 뺀 뒤 가라앉은 앙금과 섞어 구워보세요. 바삭함이 살아납니다!' },
    ...userRecipes
  ];

  const handleAddSubmit = () => {
    if (!newTitle || !newContent) return alert("내용을 채워주세요!");
    onAddRecipe({ id: Date.now(), title: newTitle, content: newContent });
    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
    alert("나의 레시피가 등록되었습니다!");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
      <header className="text-center py-6 mb-4">
        <h1 className="text-5xl font-bold text-forest-green">🍳 레시피 저장소</h1>
        <p className="text-xl text-neutral-500 mt-2 italic">우리의 맛있는 지혜를 나눠요</p>
      </header>

      <button 
        onClick={() => setIsAdding(!isAdding)}
        className="w-full py-5 bg-white border-4 border-dashed border-forest-green/20 rounded-3xl flex items-center justify-center gap-4 text-3xl font-bold text-forest-green shadow-sm mb-8 btn-pencil"
      >
        <Plus size={32} /> {isAdding ? "작성 취소" : "나만의 레시피 추가하기"}
      </button>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-10"
          >
            <div className="card border-2 border-forest-green space-y-4">
              <input 
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="환상적인 요리 이름"
                className="w-full p-4 border-2 border-neutral-100 rounded-2xl text-2xl focus:border-forest-green outline-none"
              />
              <textarea 
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="조리법을 친절하게 설명해주세요."
                className="w-full h-40 p-4 border-2 border-neutral-100 rounded-2xl text-2xl focus:border-forest-green outline-none"
              />
              <button 
                onClick={handleAddSubmit}
                className="w-full py-5 bg-forest-green text-white text-3xl font-bold rounded-2xl hover:brightness-110 active:scale-95 transition-all shadow-lg"
              >
                레시피 등록
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4 pb-10">
        {recipes.map((r) => (
          <motion.div 
            layout
            key={r.id} 
            className="card bg-white shadow-md border-2 border-forest-green/5 hover:border-forest-green/20 transition-all cursor-pointer"
            onClick={() => onRecipeClick(r)}
          >
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-3xl font-bold text-forest-green">{r.title}</h4>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onLike(r.id);
                }}
                className="flex items-center gap-1 text-pink-400 font-bold text-lg p-2 bg-pink-50 rounded-full"
              >
                ❤️ {likes[r.id] || 0}
              </button>
            </div>
            <p className="text-2xl text-gray-600 line-clamp-2 leading-relaxed italic">"{r.content}"</p>
            <div className="mt-4 flex items-center gap-2 text-forest-green font-bold text-xl">
              더 자세히 보기 <ChevronRight size={18} />
            </div>
          </motion.div>
        ))}
      </div>
      <div className="mt-10 h-10" />
    </motion.div>
  );
}

function InfoTab({ 
  userName, 
  points, 
  works, 
  purchaseHistory, 
  onOpenCart, 
  profileImg, 
  onProfileImgChange,
  userStats,
  chatMessages 
}: InfoTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImgClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onProfileImgChange(url);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
      <header className="text-center py-6">
        <h1 className="text-6xl font-bold text-forest-green">👤 숲지기 정보</h1>
      </header>

      {/* Cart Quick Access */}
      <div className="px-2 mb-8">
        <button 
          onClick={onOpenCart}
          className="w-full py-5 bg-white border-4 border-dashed border-forest-green/20 rounded-3xl flex items-center justify-center gap-4 text-3xl font-bold text-forest-green shadow-sm btn-pencil"
        >
          <ShoppingCart size={32} /> 쇼핑 장바구니 확인하기
        </button>
      </div>

      <div className="card text-center py-10 bg-gradient-to-b from-white to-orange-50/20 pencil-shadow relative overflow-hidden">
        <div className="absolute -top-10 -right-10 text-forest-green/5">
          <BookOpen size={160} />
        </div>
        
        <div className="relative inline-block mb-4 group cursor-pointer" onClick={handleImgClick}>
          <div className="relative w-40 h-40 rounded-full ring-8 ring-white shadow-inner overflow-hidden">
            <img 
              src={profileImg} 
              alt="프로필" 
              className="w-full h-full object-cover transition-transform group-hover:scale-110" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute bottom-0 right-0 p-3 bg-forest-green text-white rounded-full shadow-lg border-4 border-white transition-transform group-hover:scale-110">
            <Camera size={24} />
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        <h2 className="text-5xl font-bold text-neutral-800 mb-2">반가워요, <span className="text-forest-green">{userName || '나그네'}님</span></h2>
        <div className="flex items-center justify-center gap-3 text-3xl text-neutral-500 font-bold mb-8">
          <div className="px-5 py-2 bg-white rounded-full border-2 border-forest-green/10 shadow-sm flex items-center gap-2">
            <span className="text-point-orange text-4xl">★</span>
            나의 등수: 15위
          </div>
        </div>
        
        <div className="bg-white mx-4 p-6 rounded-3xl border-2 border-dashed border-soft-wood shadow-inner">
          <p className="text-2xl text-neutral-400 mb-1 font-bold">누적 포레스트 포인트</p>
          <p className="text-6xl font-bold text-point-orange underline decoration-double decoration-soft-wood underline-offset-8 transition-all hover:scale-110">{points}P</p>
        </div>

          <div className="grid grid-cols-2 gap-4 mx-4 mt-8">
            <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm transition-transform hover:scale-105">
              <p className="text-lg text-neutral-400 mb-1">내 활동 지수</p>
              <p className="text-2xl font-bold text-forest-green">👑 팀장: {userStats.leader}회</p>
              <p className="text-2xl font-bold text-forest-green">👤 팀원: {userStats.member}회</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm transition-transform hover:scale-105">
              <p className="text-lg text-neutral-400 mb-1">인기 투표 현황</p>
              <p className="text-2xl font-bold text-point-orange">❤️ {chatMessages.reduce((sum, m) => m.user === userName ? sum + (m.votes || 0) : sum, 0)}개</p>
              <p className="text-sm text-neutral-300 mt-1">프로 선동가 등급 🌿</p>
            </div>
          </div>
        
        <div className="border-t-2 border-dashed border-soft-wood mt-10 pt-8 text-left space-y-4">
          <h4 className="text-3xl font-bold text-forest-green flex items-center gap-3 px-4">
            <Trophy className="text-yellow-500" /> 리워드 로드맵
          </h4>
          <div className="bg-white mx-4 p-5 rounded-[20px] border-2 border-neutral-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center text-2xl font-bold px-1">
              <span className="text-neutral-600">다음 선물까지</span>
              <span className="text-point-orange">{(500 - points > 0 ? 500 - points : 0)}P 남음</span>
            </div>
            <div className="w-full bg-neutral-100 h-6 rounded-full overflow-hidden p-1 shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (points / 500) * 100)}%` }}
                className="bg-gradient-to-r from-forest-green to-point-orange h-full rounded-full transition-all duration-1000 shadow-sm"
              />
            </div>
            <p className="text-xl text-neutral-400 text-center italic">500P 달성 시 '못난이 채소 10% 쿠폰' 자동 발급!</p>
          </div>
        </div>
      </div>

      {/* Rewards History */}
      <div className="card py-8 border-t-4 border-point-orange bg-white/80">
        <h4 className="text-3xl font-bold text-forest-green mb-6 flex items-center gap-3">
          <ShoppingBag className="text-point-orange" /> 내가 받은 꾸러미
        </h4>
        <div className="space-y-3 px-2">
          {purchaseHistory.map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-50/50 border border-neutral-200 shadow-sm transition-transform hover:-translate-x-1"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-2xl">
                🎁
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-700">{item}</p>
                <p className="text-lg text-neutral-400">성공적으로 준비됨</p>
              </div>
              <CheckCircle2 className="ml-auto text-forest-green" />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="card py-8 border-t-4 border-forest-green">
        <h4 className="text-3xl font-bold text-forest-green mb-6 flex items-center gap-3">
          <PenTool className="text-blue-400" /> 나의 홍보 참여록
        </h4>
        {works.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-100">
            <PenTool size={48} className="mx-auto mb-4 opacity-10" />
            <p className="text-2xl italic font-medium">아직 기록된 홍보글이 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {works.map((w, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-white border-2 border-neutral-100 rounded-3xl text-2xl italic leading-relaxed text-gray-700 pencil-shadow relative"
              >
                <div className="absolute -top-3 -left-2 bg-forest-green/10 p-2 rounded-full">
                  <NavIcon size={16} className="text-forest-green" />
                </div>
                "{w}"
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <div className="h-10" />
    </motion.div>
  );
}
