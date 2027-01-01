import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Music } from 'lucide-react';
import buttonBorderSecondary from '../../../../assets/images/Buttonbordersecoundary.png';
import cardFrameImg from '../../../../assets/images/cardFreame.png';

const FALLBACK_SONG_IMAGE =
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80';

export const SongCard = ({ song }) => {
  const navigate = useNavigate();
  const [isDownloaded, setIsDownloaded] = React.useState(false);

  const isForgeWinner = song.source_type === 'creative_forge';
  const languageName = song.language?.name || 'Multilingual';
  const versionText = `v${song.current_lyric_version || '1.0'}`;
  const audioUrl = song.audio || song.audio_url || null;

  const handleDownload = (e) => {
    e.stopPropagation();
    if (!audioUrl) {
      navigate(`/community/living-archives/songs/${song.id}`);
      return;
    }

    const link = document.createElement('a');
    link.href = audioUrl;
    link.target = '_blank';
    link.download = `${song.title || 'song'}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsDownloaded(true);
    setTimeout(() => {
      setIsDownloaded(false);
    }, 1500);
  };

  return (
    <div className="w-[300px] h-[460px] relative select-none mx-auto shrink-0 flex items-center justify-center">
      {/* 1. Inner Parchment Content Box */}
      <div className="w-[240px] h-[400px] bg-[#FFF1E0] shadow-md flex flex-col justify-between items-start overflow-hidden rounded-xs z-0 p-1">
        {/* Top Image Preview + Source Badge + Music Icon */}
        <div className="w-full h-44 relative overflow-hidden shrink-0 group rounded-xs">
          <img
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={song.image || FALLBACK_SONG_IMAGE}
            alt={song.title}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-yellow-950/0 via-yellow-950/20 to-yellow-950/80" />

          {/* Top Left Source Badge */}
          <div className="absolute left-2 top-2 px-2.5 py-0.5 bg-white backdrop-blur-xs flex items-center justify-center shadow-xs">
            <span className="text-neutral-950 text-[10px] font-medium font-Merriweather leading-4 uppercase tracking-wider">
              {isForgeWinner ? 'Forge Winner' : 'Archive'}
            </span>
          </div>

          <div className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-white/20 outline outline-[0.80px] outline-white/60 backdrop-blur-[5px] flex items-center justify-center text-orange-100 shadow-md">
            <Music size={15} />
          </div>
        </div>

        {/* Lower Content: Language, Title, Version, View Song, Download */}
        <div className="w-full px-2 pt-1 pb-1 flex flex-col justify-between flex-1 text-left">
          <div className="w-full flex flex-col justify-start items-start">
            <span className="text-yellow-950 text-xs font-normal font-Merriweather uppercase leading-4">
              {languageName}
            </span>

            <h3 className="text-stone-700 text-base font-normal font-Merriweather leading-snug line-clamp-1 mt-0.5">
              {song.title}
            </h3>

            <div className="w-full pt-1.5 mt-1 border-t border-stone-300 flex justify-between items-center text-xs font-Merriweather">
              <span className="text-stone-500/70">Current version</span>
              <span className="text-yellow-950 font-normal">{versionText}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full flex flex-col justify-start items-center gap-1.5 pt-1.5">
            <button
              type="button"
              onClick={() => navigate(`/community/living-archives/songs/${song.id}`)}
              className="w-full h-9 relative bg-[#755F48] hover:bg-[#634f3c] text-white text-xs font-normal font-Merriweather tracking-wide flex items-center justify-center transition-colors cursor-pointer group shadow-xs"
            >
              <img
                src={buttonBorderSecondary}
                alt="button border"
                className="absolute inset-0 w-full h-full pointer-events-none object-fill"
              />
              <span className="relative z-10">View song</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className={`w-full h-7 px-2 ${
                isDownloaded
                  ? 'bg-emerald-600/20 text-emerald-800'
                  : 'bg-stone-600/15 hover:bg-stone-600/25 text-stone-600 hover:text-stone-800'
              } text-xs font-normal font-Merriweather flex justify-center items-center gap-1.5 transition-colors cursor-pointer`}
            >
              <Download
                size={13}
                className={isDownloaded ? 'text-emerald-700' : 'text-stone-500'}
              />
              <span>
                {isDownloaded ? 'Downloaded' : audioUrl ? 'Download' : 'View Lyrics'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Ornate Golden Frame Overlay */}
      <img
        src={cardFrameImg}
        alt="Ornate Card Frame"
        className="w-full h-full object-fill pointer-events-none absolute inset-0 z-10 drop-shadow-xl"
      />
    </div>
  );
};

export default SongCard;
