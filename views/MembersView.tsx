
import React from 'react';
import Card from '../components/Card';
import { UserPlus, Settings, QrCode, ShieldCheck } from 'lucide-react';
import { MOCK_MEMBERS } from '../constants';

const MembersView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-[#5D534A]">旅行小隊</h1>
        <button className="p-2 text-gray-400"><Settings size={20} /></button>
      </div>

      {/* Group Info */}
      <Card className="bg-white border-2 border-[#6B99C3]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-[#A5C9CA] rounded-[2rem] flex items-center justify-center text-white soft-shadow">
            <QrCode size={32} />
          </div>
          <div>
            <h2 className="text-xl font-black">東京攻略組 🇯🇵</h2>
            <p className="text-xs text-gray-400">群組 ID: TYO-202405</p>
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <button className="flex-1 bg-[#6B99C3] text-white py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 soft-shadow">
            <UserPlus size={16} /> 邀請成員
          </button>
          <button className="bg-[#F7F4EB] text-[#5D534A] px-4 rounded-2xl font-black text-xs soft-shadow">
            旅費交接
          </button>
        </div>
      </Card>

      {/* Members List */}
      <div className="space-y-4">
        <h3 className="font-black text-sm text-gray-400 ml-2 uppercase tracking-widest">Team Members</h3>
        {MOCK_MEMBERS.map((member, i) => (
          <div key={member.id} className="bg-white border border-[#E0E5D5] rounded-3xl p-4 flex items-center justify-between soft-shadow">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img src={member.avatar} className="w-12 h-12 rounded-full border-2 border-[#6B99C3]" alt={member.name} />
                {i === 0 && (
                   <div className="absolute -top-1 -right-1 bg-[#E6A15C] text-white p-1 rounded-full border-2 border-white">
                     <ShieldCheck size={10} />
                   </div>
                )}
              </div>
              <div>
                <h4 className="font-black text-[#5D534A]">{member.name}</h4>
                <p className="text-[10px] text-gray-400">{i === 0 ? '管理員' : '冒險者'}</p>
              </div>
            </div>
            <button className="text-[10px] font-black text-[#6B99C3] bg-[#F7F4EB] px-3 py-1 rounded-full uppercase">
              Profile
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MembersView;
