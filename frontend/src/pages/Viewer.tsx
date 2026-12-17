import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import apiClient from '../api/client';

const ELEMENT_COLORS: Record<string, number> = {
  C: 0x94a3b8,
  N: 0x3b82f6,
  O: 0xef4444,
  S: 0xfacc15,
  H: 0xe5e7eb,
  F: 0x22c55e,
  Cl: 0x22c55e,
  Br: 0xb45309,
  P: 0xf97316,
};

const VIEW_TABS = [
  ['Workspace', 'science'],
  ['Atomic Map', 'hub'],
  ['Toxicity Profile', 'warning'],
  ['Structure History', 'history'],
  ['Export', 'ios_share'],
] as const;

export default function Viewer() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mount = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const initialSmiles = params.get('smiles') || '';
  const [smiles, setSmiles] = useState(initialSmiles);
  const [smilesDraft, setSmilesDraft] = useState(initialSmiles);
  const [model, setModel] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [tab, setTab] = useState(initialSmiles ? 'Atomic Map' : 'Workspace');
  const [style, setStyle] = useState<'balls' | 'space' | 'wire'>('balls');
  const [color, setColor] = useState<'element' | 'attention' | 'charge'>('element');
  const [rotate, setRotate] = useState(true);
  const [threshold, setThreshold] = useState(0.5);
  const [error, setError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient.get('/api/predictions', { params: { limit: 20 } })
      .then((response) => {
        if (!active) return;
        const items = response.data.items || [];
        setHistory(items);
        if (!initialSmiles && items[0]?.smiles) {
          setSmiles(items[0].smiles);
          setSmilesDraft(items[0].smiles);
          setTab('Atomic Map');
        }
      })
      .catch((requestError) => {
        if (active) setHistoryError(requestError.message || 'Could not load structure history');
      });
    return () => {
      active = false;
    };
  }, [initialSmiles]);

  useEffect(() => {
    let active = true;
    if (!smiles.trim()) {
      setModel(null);
      setProfile(null);
      setError(null);
      setProfileError(null);
      return () => {
        active = false;
      };
    }

    setIsLoading(true);
    setError(null);
    setProfileError(null);
    setProfile(null);
    apiClient.post('/api/structure/3d', { smiles })
      .then(async (response) => {
        if (!active) return;
        setModel(response.data);
        try {
          const prediction = await apiClient.post('/api/predict', {
            smiles: response.data?.smiles || smiles,
            model: 'xgboost',
            include_heatmap: true,
          });
          if (active) setProfile(prediction.data);
        } catch (requestError: any) {
          if (active) setProfileError(requestError.message || 'Could not load the toxicity profile');
        }
      })
      .catch((requestError) => {
        if (active) {
          setModel(null);
          setError(requestError.message || 'Could not load the molecular structure');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [smiles]);

  useEffect(() => {
    if (!mount.current || !model?.atoms?.length) return undefined;
    const host = mount.current;
    host.replaceChildren();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 12);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(10, 10, 10);
    scene.add(light);

    const group = new THREE.Group();
    model.atoms.forEach((atom: any) => {
      let atomColor = ELEMENT_COLORS[atom.element] || 0x94a3b8;
      if (color === 'attention') atomColor = atom.attention >= threshold ? 0xff4d57 : 0x00d4aa;
      if (color === 'charge') atomColor = atom.charge > 0 ? 0xff4d57 : atom.charge < 0 ? 0x3b82f6 : 0x94a3b8;

      const radius = style === 'space'
        ? (atom.element === 'H' ? 0.24 : 0.72)
        : (atom.element === 'H' ? 0.12 : 0.32);
      const geometry = new THREE.SphereGeometry(radius, 24, 24);
      const material = style === 'wire'
        ? new THREE.MeshBasicMaterial({ color: atomColor, wireframe: true })
        : new THREE.MeshPhongMaterial({ color: atomColor, shininess: 80 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(atom.x, atom.y, atom.z);
      group.add(mesh);
    });

    if (style !== 'space') {
      model.bonds?.forEach((bond: any) => {
        const start = model.atoms[bond.a];
        const end = model.atoms[bond.b];
        if (!start || !end) return;
        const from = new THREE.Vector3(start.x, start.y, start.z);
        const to = new THREE.Vector3(end.x, end.y, end.z);
        const direction = to.clone().sub(from);
        const geometry = new THREE.CylinderGeometry(0.055, 0.055, direction.length(), 8);
        const material = style === 'wire'
          ? new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true })
          : new THREE.MeshPhongMaterial({ color: 0x94a3b8 });
        const cylinder = new THREE.Mesh(geometry, material);
        cylinder.position.copy(from).add(to).multiplyScalar(0.5);
        cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
        group.add(cylinder);
      });
    }
    scene.add(group);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      if (rotate) group.rotation.y += 0.003;
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      controls.dispose();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((material) => material.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [model, style, color, rotate, threshold]);

  const zoom = (factor: number) => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.position.multiplyScalar(factor);
    camera.position.clampLength(4, 30);
  };

  const loadStructure = () => {
    if (!smilesDraft.trim()) {
      setError('Enter a SMILES string to load a molecule.');
      return;
    }
    setError(null);
    setSmiles(smilesDraft.trim());
    setTab('Atomic Map');
  };

  const exportPng = () => {
    setActionError(null);
    try {
      const renderer = rendererRef.current;
      if (!renderer) throw new Error('Load a molecule before exporting its image.');
      const link = document.createElement('a');
      link.href = renderer.domElement.toDataURL('image/png');
      link.download = 'molecule.png';
      link.click();
    } catch (exportError: any) {
      setActionError(exportError.message || 'Could not export the molecular image');
    }
  };

  const copySmiles = async () => {
    setActionError(null);
    try {
      await navigator.clipboard.writeText(smiles);
    } catch (copyError: any) {
      setActionError(copyError.message || 'Could not copy SMILES to the clipboard');
    }
  };

  const exportMol = async () => {
    setActionError(null);
    try {
      if (!smiles) throw new Error('Load a molecule before exporting its MOL file.');
      const response = await apiClient.post('/api/structure/sdf', { smiles }, { responseType: 'text' });
      const blob = new Blob([response.data], { type: 'chemical/x-mdl-molfile' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'molecule.mol';
      link.click();
      URL.revokeObjectURL(url);
    } catch (exportError: any) {
      setActionError(exportError.message || 'Could not export the MOL file');
    }
  };

  const openHistoryItem = (item: any) => {
    setSmilesDraft(item.smiles);
    setSmiles(item.smiles);
    setTab('Atomic Map');
  };
  const profileRisk = typeof profile?.herg_risk_score === 'number'
    ? profile.herg_risk_score
    : typeof profile?.probability === 'number' ? profile.probability : 0;
  const riskPercent = Math.min(100, Math.max(0, profileRisk * 100));

  return (
    <div className="flex min-h-[calc(100vh-9rem)] w-full overflow-hidden bg-surface-container-lowest text-on-surface">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#3b4a44]/15 bg-[#0e1322] font-body text-sm antialiased md:flex">
        <div className="border-b border-[#3b4a44]/15 bg-[#161b2b] p-6">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-surface-container-highest text-primary">
              <span className="material-symbols-outlined">biotech</span>
            </div>
            <div>
              <h2 className="font-headline text-lg font-extrabold text-primary">CardioSense AI</h2>
              <p className="text-xs text-on-surface-variant">Molecular Viewer</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate('/predict')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-primary to-primary-container py-2 font-semibold text-on-primary shadow-[0px_10px_20px_rgba(70,241,197,0.15)] transition-opacity hover:opacity-90">
            <span className="material-symbols-outlined text-sm">add</span>
            New Analysis
          </button>
        </div>
        <nav aria-label="Molecular viewer tabs" className="flex flex-1 flex-col gap-1 overflow-y-auto py-4">
          {VIEW_TABS.map(([label, icon]) => (
            <button
              key={label}
              type="button"
              onClick={() => setTab(label)}
              aria-current={tab === label ? 'page' : undefined}
              className={`flex items-center gap-3 border-l-4 px-4 py-3 text-left transition-all duration-300 ease-in-out ${
                tab === label
                  ? 'border-primary bg-gradient-to-r from-primary/10 to-transparent font-semibold text-primary'
                  : 'border-transparent text-slate-500 hover:bg-[#25293a]/50 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined">{icon}</span>
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto border-t border-[#3b4a44]/15 bg-[#161b2b] p-4">
          <button type="button" onClick={() => navigate('/docs')} className="flex w-full items-center gap-3 rounded-md px-4 py-2 text-left text-slate-500 transition-all duration-300 hover:bg-[#25293a]/50 hover:text-slate-200">
            <span className="material-symbols-outlined text-sm">menu_book</span>
            Documentation
          </button>
        </div>
      </aside>

      <main className="relative min-h-[680px] min-w-0 flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#5b21b6,_#17102d_42%,_#090e1c_82%)]">
        <div className="pointer-events-none absolute inset-0 z-0 bg-micro-grid opacity-30 mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-surface-container-lowest/70 to-surface-container-lowest" />
        <div ref={mount} className="absolute inset-0 z-10 h-full w-full" aria-label="Interactive 3D molecular structure" />

        {error && (
          <div role="alert" className="absolute left-1/2 top-1/2 z-50 max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-error/40 bg-surface-container-lowest/90 px-6 py-4 text-error shadow-xl">
            {error}
          </div>
        )}
        {isLoading && <div role="status" className="absolute left-1/2 top-6 z-30 -translate-x-1/2 rounded-full bg-surface-container-lowest/80 px-4 py-2 text-sm text-on-surface-variant">Loading molecular structure...</div>}

        <section className="glass-panel primary-glow absolute left-8 top-1/2 z-40 max-h-[82%] w-80 -translate-y-1/2 overflow-y-auto rounded-xl p-6 max-lg:left-4 max-lg:w-72">
          {tab === 'Workspace' && (
            <>
              <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
                <span className="material-symbols-outlined text-sm">science</span>
                Workspace
              </h3>
              <label htmlFor="viewer-smiles" className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400">SMILES String</label>
              <textarea
                id="viewer-smiles"
                value={smilesDraft}
                onChange={(event) => setSmilesDraft(event.target.value)}
                placeholder="Paste or type a SMILES string"
                className="h-32 w-full resize-y rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-3 font-mono text-xs text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button type="button" onClick={loadStructure} className="mt-3 w-full rounded-lg bg-primary-container px-4 py-2 font-headline text-sm font-bold text-on-primary transition-opacity hover:opacity-90">
                Load molecule
              </button>
              <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">The 3D structure and toxicity attention profile are generated from the loaded molecule.</p>
            </>
          )}

          {tab === 'Atomic Map' && (
            <>
              <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
                <span className="material-symbols-outlined text-sm">science</span>
                Molecular Properties
              </h3>
              {!model && <p className="mb-4 text-sm text-on-surface-variant">Load a valid SMILES string in Workspace to inspect its properties.</p>}
              <div className="space-y-4">
                <div className="group border-b border-outline-variant/20 pb-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">Formula</p>
                  <p className="font-headline text-xl text-white transition-colors group-hover:text-primary">{model?.formula || '—'}</p>
                </div>
                <div className="group border-b border-outline-variant/20 pb-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">Molecular Weight</p>
                  <p className="font-headline text-xl text-white transition-colors group-hover:text-primary">
                    {typeof model?.mol_weight === 'number' ? model.mol_weight.toFixed(2) : '—'}
                    <span className="font-body text-sm text-slate-500"> g/mol</span>
                  </p>
                </div>
                <div className="group border-b border-outline-variant/20 pb-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">LogP</p>
                  <div className="flex items-end gap-3">
                    <p className="font-headline text-xl text-white transition-colors group-hover:text-primary">{typeof model?.logp === 'number' ? model.logp.toFixed(2) : '—'}</p>
                    <div className="mb-1.5 h-2 w-24 overflow-hidden rounded-full border border-outline-variant/30 bg-surface-container-lowest">
                      <div className="h-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, ((model?.logp ?? 0) + 2) / 10 * 100))}%` }} />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-lg border border-outline-variant/10 bg-surface-container-highest/50 p-3">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">H-Bond Donors</p>
                    <p className="font-headline text-2xl text-white">{model?.hbd ?? '—'}</p>
                  </div>
                  <div className="rounded-lg border border-outline-variant/10 bg-surface-container-highest/50 p-3">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">H-Bond Acceptors</p>
                    <p className="font-headline text-2xl text-white">{model?.hba ?? '—'}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'Toxicity Profile' && (
            <>
              <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
                <span className="material-symbols-outlined text-sm">warning</span>
                Toxicity Profile
              </h3>
              {profileError && <p role="alert" className="mb-3 text-sm text-error">{profileError}</p>}
              {profile ? (
                <div className="space-y-4 text-sm">
                  <p className="border-b border-outline-variant/20 pb-3 text-on-surface-variant">hERG score <strong className="float-right text-on-surface">{typeof profile.herg_risk_score === 'number' ? `${(profile.herg_risk_score * 100).toFixed(1)}%` : 'N/A'}</strong></p>
                  <p className="border-b border-outline-variant/20 pb-3 text-on-surface-variant">Risk <strong className="float-right text-on-surface">{profile.herg_risk_level || 'N/A'}</strong></p>
                  <p className="border-b border-outline-variant/20 pb-3 text-on-surface-variant">QT <strong className="float-right text-on-surface">{profile.qt_risk_category || 'N/A'}</strong></p>
                  <p className="border-b border-outline-variant/20 pb-3 text-on-surface-variant">IC50 <strong className="float-right text-on-surface">{profile.ic50_nm == null ? 'N/A' : `${profile.ic50_nm} nM`}</strong></p>
                  <p className="text-on-surface-variant">Verdict <strong className="float-right text-on-surface">{profile.toxicity_label || 'N/A'}</strong></p>
                </div>
              ) : (
                <p className="text-sm text-on-surface-variant">{isLoading ? 'Loading real prediction...' : 'Load a molecule to view its toxicity profile.'}</p>
              )}
            </>
          )}

          {tab === 'Structure History' && (
            <>
              <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
                <span className="material-symbols-outlined text-sm">history</span>
                Structure History
              </h3>
              {historyError && <p role="alert" className="mb-3 text-sm text-error">{historyError}</p>}
              {history.length ? (
                <div className="max-h-[55vh] space-y-2 overflow-y-auto">
                  {history.map((item, index) => (
                    <button key={item.analysis_id || `${item.smiles}-${index}`} type="button" onClick={() => openHistoryItem(item)} className="block w-full break-all rounded-lg border border-outline-variant/30 px-3 py-2 text-left font-mono text-xs text-on-surface transition-colors hover:border-primary/50 hover:bg-surface-container-highest">
                      {item.drug_name || item.smiles}
                    </button>
                  ))}
                </div>
              ) : !historyError ? <p className="text-sm text-on-surface-variant">No previous structures found.</p> : null}
            </>
          )}

          {tab === 'Export' && (
            <>
              <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
                <span className="material-symbols-outlined text-sm">ios_share</span>
                Export Structure
              </h3>
              <div className="space-y-3">
                <button type="button" onClick={exportPng} className="flex w-full items-center gap-3 rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-on-surface transition-colors hover:border-primary/50 hover:bg-surface-container-highest">
                  <span className="material-symbols-outlined text-primary">image</span>
                  Export PNG
                </button>
                <button type="button" onClick={copySmiles} className="flex w-full items-center gap-3 rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-on-surface transition-colors hover:border-primary/50 hover:bg-surface-container-highest">
                  <span className="material-symbols-outlined text-primary">content_copy</span>
                  Copy SMILES
                </button>
                <button type="button" onClick={exportMol} className="flex w-full items-center gap-3 rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-on-surface transition-colors hover:border-primary/50 hover:bg-surface-container-highest">
                  <span className="material-symbols-outlined text-primary">download</span>
                  Download MOL
                </button>
                {actionError && <p role="alert" className="text-sm text-error">{actionError}</p>}
              </div>
            </>
          )}
        </section>

        <section className="glass-panel primary-glow absolute right-8 top-1/2 z-40 w-72 -translate-y-1/2 rounded-xl p-6 max-lg:right-4 max-lg:w-64">
          <h3 className="mb-6 flex items-center gap-2 font-headline text-lg tracking-tight text-primary">
            <span className="material-symbols-outlined text-sm">settings_suggest</span>
            Visualization
          </h3>
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">Camera Control</p>
              <div className="flex gap-2">
                <button type="button" aria-pressed={rotate} onClick={() => setRotate((enabled) => !enabled)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-outline-variant/30 bg-surface-container-highest py-2 text-sm text-white transition-colors hover:bg-surface-bright">
                  <span className="material-symbols-outlined text-sm">360</span>
                  {rotate ? 'Pause' : 'Rotate'}
                </button>
                <button type="button" aria-label="Zoom in" onClick={() => zoom(0.8)} className="flex w-12 items-center justify-center rounded-lg border border-outline-variant/30 bg-surface-container-highest py-2 text-sm text-white transition-colors hover:bg-surface-bright">
                  <span className="material-symbols-outlined text-sm">zoom_in</span>
                </button>
                <button type="button" aria-label="Zoom out" onClick={() => zoom(1.25)} className="flex w-12 items-center justify-center rounded-lg border border-outline-variant/30 bg-surface-container-highest py-2 text-sm text-white transition-colors hover:bg-surface-bright">
                  <span className="material-symbols-outlined text-sm">zoom_out</span>
                </button>
              </div>
            </div>

            <fieldset>
              <legend className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">Render Style</legend>
              <div className="flex flex-col gap-2">
                {([
                  ['balls', 'Ball-and-Stick'],
                  ['space', 'Space-fill'],
                  ['wire', 'Wireframe'],
                ] as const).map(([value, label]) => (
                  <label key={value} onClick={() => setStyle(value)} className="flex cursor-pointer items-center gap-3 rounded p-2 transition-colors hover:bg-surface-container-highest/50">
                    <input className="sr-only" type="radio" name="render-style" value={value} checked={style === value} onChange={() => setStyle(value)} />
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${style === value ? 'border-primary' : 'border-outline-variant'}`}>
                      {style === value && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </span>
                    <span className={`text-sm ${style === value ? 'font-medium text-white' : 'text-slate-400'}`}>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">Color Mapping</p>
              <div className="flex rounded-lg border border-outline-variant/20 bg-surface-container-lowest p-1">
                {([
                  ['element', 'Element'],
                  ['attention', 'Attention'],
                  ['charge', 'Charge'],
                ] as const).map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={color === value} onClick={() => setColor(value)} className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${color === value ? 'border border-outline-variant/30 bg-surface-container-highest text-primary shadow-sm' : 'text-slate-400 hover:text-white'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-xs font-medium uppercase tracking-wider text-slate-400" htmlFor="toxicity-threshold">
              Toxicity threshold
              <span className="float-right font-mono text-primary">{Math.round(threshold * 100)}%</span>
            </label>
            <input id="toxicity-threshold" className="mt-2 w-full accent-primary" type="range" min="0" max="1" step="0.05" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
          </div>
        </section>

        <div className="glass-panel absolute bottom-8 left-1/2 z-40 flex -translate-x-1/2 items-center gap-6 rounded-full border border-outline-variant/20 px-8 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.5)] max-lg:bottom-4 max-lg:gap-3 max-lg:px-4">
          <span className="whitespace-nowrap text-xs font-medium uppercase tracking-wider text-slate-400">Toxicity Attention</span>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Safe</span>
            <div className="relative h-2 w-64 rounded-full border border-outline-variant/30 bg-gradient-to-r from-slate-600 via-primary-container to-red-500 max-lg:w-32">
              <div className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border border-surface-dim bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" style={{ left: `${riskPercent}%` }} />
            </div>
            <span className="text-xs font-bold text-red-400">Toxic</span>
          </div>
        </div>
      </main>
    </div>
  );
}
