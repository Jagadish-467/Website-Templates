import { useState } from 'react';
import { BrandId } from './brands';
import { BrandDock } from './components/BrandDock';
import { ShowcaseExperience } from './components/ShowcaseExperience';

export default function App() {
  const [activeBrandId, setActiveBrandId] = useState<BrandId>('melto');
  const [replayNonce, setReplayNonce] = useState(0);

  const handleSelectBrand = (id: BrandId) => {
    if (id === activeBrandId) {
      setReplayNonce((n) => n + 1);
    } else {
      setActiveBrandId(id);
    }
  };

  const handleReplayIntro = () => {
    setReplayNonce((n) => n + 1);
  };

  return (
    <>
      <ShowcaseExperience brandId={activeBrandId} replayNonce={replayNonce} />
      <BrandDock
        activeBrandId={activeBrandId}
        onSelectBrand={handleSelectBrand}
        onReplayIntro={handleReplayIntro}
      />
    </>
  );
}
