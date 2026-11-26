'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { User } from '@supabase/supabase-js';
import mapboxgl from 'mapbox-gl';
import type * as GeoJSON from 'geojson';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Dialog } from 'primereact/dialog';
import 'primereact/resources/themes/mira/theme.css';
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, ChevronRight, Compass, Globe2, LoaderCircle, LocateFixed, Mail, MapPin, Plus, Search, Sparkles, Trash2, Users, X } from 'lucide-react';
import ResearchType from '@/public/ResearchTypes.json';
import { addData, removeData } from './test';
import { getAllMarkerUserData, getUserDataExists } from './getMapData';
import styles from './worldmap.module.css';

type Member = NonNullable<Awaited<ReturnType<typeof getAllMarkerUserData>>>[number];
type Coordinate = [number, number];
const MEMBER_PAGE_SIZE = 20;
const MEMBER_SOURCE = 'community-members';
const MEMBER_SHADOW_LAYER = 'community-member-shadows';
const MEMBER_LAYER = 'community-member-pins';
const SELECTED_HALO_LAYER = 'selected-member-halo';
const SELECTED_PIN_LAYER = 'selected-member-pin';
const WORLD_VIEW = { center: [35, 25] as Coordinate, zoom: 1.7 };
const HOVERED: mapboxgl.ExpressionSpecification = ['boolean', ['feature-state', 'hover'], false];

function memberFeaturesAt(instance: mapboxgl.Map, point: mapboxgl.Point) {
  if (!instance.getLayer(MEMBER_LAYER)) return [];
  // Preserve a generous touch target without creating a DOM element for every pin.
  const layers = [SELECTED_PIN_LAYER, MEMBER_LAYER].filter((id) => instance.getLayer(id));
  return instance.queryRenderedFeatures([[point.x - 14, point.y - 14], [point.x + 14, point.y + 14]], { layers });
}

// Marker elements sit inside the map container, so clicks on them also reach map listeners.
// Check the event's path rather than the target's current ancestors: React handles a click on a
// callout button first and can unmount that button before Mapbox's container listener runs, and
// a detached target no longer has the marker as an ancestor.
function fromMarker(event: mapboxgl.MapMouseEvent) {
  const original = event.originalEvent;
  const path = typeof original?.composedPath === 'function' ? original.composedPath() : [];
  if (path.some((node) => node instanceof Element && node.classList.contains('mapboxgl-marker'))) return true;
  const target = original?.target;
  return target instanceof Element && Boolean(target.closest('.mapboxgl-marker'));
}

function MemberAvatar({ member, className = '' }: { member: Member; className?: string }) {
  const src = safeWebUrl(member.avatar_url);
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <span className={`${styles.memberAvatar} ${className}`} aria-hidden="true">
      <span>{initials(member.full_name)}</span>
      {src && src !== failedSrc && <img src={src} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} />}
    </span>
  );
}

function safeWebUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function initials(name: string) {
  return (name || '?').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function formatCoordinates(latitude: number, longitude: number) {
  return `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}, ${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`;
}

function memberSubtitle(member: Member) {
  return member.user_research_tag || member.user_occupation || 'DSSP community';
}

// Pins dropped after panning across the date line arrive with longitudes past ±180.
// Mapbox draws those fine, but they are out of range, so bring them back into [-180, 180].
function wrapLongitude(longitude: number) {
  if (!Number.isFinite(longitude) || Math.abs(longitude) <= 180) return longitude;
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

function normalizeMembers(data: Member[]) {
  return data.map((member) => {
    const longitude = wrapLongitude(member.user_location_y);
    return longitude === member.user_location_y ? member : { ...member, user_location_y: longitude };
  });
}

function hasCoordinates(member: Member) {
  return Number.isFinite(member.user_location_x) && Number.isFinite(member.user_location_y)
    && Math.abs(member.user_location_x) <= 90 && Math.abs(member.user_location_y) <= 180;
}

// The member whose pin opens by default when someone first visits the map.
const DEFAULT_FEATURED_NAME = 'rabia akhtar';

function isDefaultFeatured(member: Member) {
  const name = (member.full_name ?? '').toLowerCase().replace(/^dr\.?\s+/, '').replace(/\s+/g, ' ').trim();
  return name === DEFAULT_FEATURED_NAME;
}

export default function Worldmap({ authorized }: { authorized: User | null }) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const memberList = useRef<HTMLDivElement>(null);
  const loadMoreTrigger = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(MEMBER_PAGE_SIZE);
  const map = useRef<mapboxgl.Map | null>(null);
  const draftMarker = useRef<mapboxgl.Marker | null>(null);
  const profileHeading = useRef<HTMLHeadingElement>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [hasMarker, setHasMarker] = useState(false);
  const [query, setQuery] = useState('');
  const [field, setField] = useState('');
  const [selected, setSelected] = useState<Member | null>(null);
  // A random member whose pin opens on first load; cleared as soon as anyone is chosen.
  const [featured, setFeatured] = useState<Member | null>(null);
  const featuredPicked = useRef(false);
  const [calloutElement, setCalloutElement] = useState<HTMLDivElement | null>(null);
  const hoveredPin = useRef<number | null>(null);
  const placingRef = useRef(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [coordinates, setCoordinates] = useState<Coordinate | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');
  const [research, setResearch] = useState('');
  const [otherResearch, setOtherResearch] = useState('');
  const [linkedinLink, setLinkedInLink] = useState('');
  const [summary, setSummary] = useState('');

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setDataError('');
    try {
      const [data, exists] = await Promise.all([
        getAllMarkerUserData(),
        authorized ? getUserDataExists() : Promise.resolve(false),
      ]);
      if (data === null) throw new Error('Unable to load profiles.');
      setMembers(normalizeMembers(data));
      setHasMarker(exists);
    } catch {
      setDataError('We couldn’t load the community. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [authorized]);

  useEffect(() => { void loadMembers(); }, [loadMembers]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!sidebarOpen || !isMobile || !sidebar.current) return;
    const panel = sidebar.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, select, [tabindex="0"]'))
      .filter((element) => element.getClientRects().length > 0);
    focusable()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    panel.addEventListener('keydown', handleKey);
    return () => { panel.removeEventListener('keydown', handleKey); previousFocus?.focus(); };
  }, [sidebarOpen, isMobile]);

  useEffect(() => {
    if (selected) profileHeading.current?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!mapContainer.current) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_KEY;
    if (!token) {
      setMapError('The map isn’t configured yet. You can still explore the community below.');
      return;
    }

    let instance: mapboxgl.Map;
    try {
      instance = new mapboxgl.Map({
        container: mapContainer.current,
        accessToken: token,
        style: process.env.NEXT_PUBLIC_MAPBOX_STYLE || 'mapbox://styles/ahmkhn/cm0t536km002101nt0xc1fwvq',
        projection: 'globe',
        zoom: WORLD_VIEW.zoom,
        center: WORLD_VIEW.center,
        attributionControl: false,
      });
    } catch {
      setMapError('The map couldn’t start in this browser. You can still browse the community.');
      return;
    }

    map.current = instance;
    instance.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'top-right');
    instance.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: false },
      trackUserLocation: false,
      showUserHeading: false,
    }), 'top-right');
    instance.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right');
    instance.on('style.load', () => instance.setFog({}));
    instance.on('load', () => { setMapReady(true); setMapError(''); });
    instance.on('error', () => {
      if (!instance.isStyleLoaded()) setMapError('Map tiles are unavailable. Check your connection or map configuration.');
    });
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(mapContainer.current);

    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
    };
  }, []);

  const fields = useMemo(() => Array.from(new Set(members.map((member) => member.user_research_tag).filter(Boolean))).sort(), [members]);
  const filteredMembers = useMemo(() => {
    const search = query.trim().toLowerCase();
    return members.filter((member) => (!field || member.user_research_tag === field)
      && (!search || [member.full_name, member.user_research_tag, member.user_occupation, member.summary].some((value) => value?.toLowerCase().includes(search))));
  }, [members, query, field]);
  const pinnedCount = useMemo(() => members.filter(hasCoordinates).length, [members]);
  const focused = selected ?? featured;
  const focusedOnMap = focused && hasCoordinates(focused) && filteredMembers.includes(focused) ? focused : null;

  // Only mount photos for the current directory pages; all matching map pins remain available.
  const visibleMembers = filteredMembers.slice(0, visibleCount);
  const hasMoreMembers = visibleCount < filteredMembers.length;
  useEffect(() => {
    setVisibleCount(MEMBER_PAGE_SIZE);
    if (memberList.current) memberList.current.scrollTop = 0;
  }, [query, field]);

  useEffect(() => {
    const root = memberList.current;
    const target = loadMoreTrigger.current;
    if (!root || !target || !hasMoreMembers || loading || dataError || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setVisibleCount((count) => count + MEMBER_PAGE_SIZE);
      }
    }, { root, rootMargin: '0px 0px 100px 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [visibleCount, filteredMembers.length, hasMoreMembers, selected, sidebarOpen, loading, dataError]);

  const selectMember = useCallback((member: Member) => {
    setFeatured(null);
    setSelected(member);
    setSidebarOpen(true);
    if (hasCoordinates(member)) map.current?.flyTo({ center: [member.user_location_y, member.user_location_x], zoom: 5, essential: false });
  }, []);

  const showOnMap = (member: Member) => {
    if (!hasCoordinates(member)) return;
    setSidebarOpen(false);
    map.current?.flyTo({ center: [member.user_location_y, member.user_location_x], zoom: 6, essential: false });
  };

  useEffect(() => {
    if (!mapReady || !map.current) return;
    const instance = map.current;
    const data: GeoJSON.FeatureCollection<GeoJSON.Point> = {
      type: 'FeatureCollection',
      features: filteredMembers.flatMap((member) => hasCoordinates(member) ? [{
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [member.user_location_y, member.user_location_x] },
        properties: { memberIndex: members.indexOf(member) },
      }] : []),
    };
    const source = instance.getSource(MEMBER_SOURCE) as mapboxgl.GeoJSONSource | undefined;
    if (source) source.setData(data);
    else {
      // memberIndex doubles as the feature id so hover state survives filter updates.
      instance.addSource(MEMBER_SOURCE, { type: 'geojson', data, promoteId: 'memberIndex' });
      // A soft, offset shadow lifts every pin off the basemap.
      instance.addLayer({
        id: MEMBER_SHADOW_LAYER, type: 'circle', source: MEMBER_SOURCE,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 9, 5, 11.5, 10, 14],
          'circle-color': '#0d1f16',
          'circle-opacity': 0.3,
          'circle-blur': 0.75,
          'circle-translate': [0, 2.5],
        },
      });
      instance.addLayer({
        id: MEMBER_LAYER, type: 'circle', source: MEMBER_SOURCE,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'],
            1, ['case', HOVERED, 9, 7],
            5, ['case', HOVERED, 11.5, 9],
            10, ['case', HOVERED, 14, 11.5]],
          'circle-color': ['case', HOVERED, '#2f6d4d', '#1f4a36'],
          'circle-stroke-width': ['case', HOVERED, 3.5, 3],
          'circle-stroke-color': '#ffffff',
        },
      });
      // These layers draw above every ordinary pin, including pins at identical coordinates.
      instance.addLayer({
        id: SELECTED_HALO_LAYER, type: 'circle', source: MEMBER_SOURCE,
        filter: ['==', ['get', 'memberIndex'], -1],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 22, 6, 28],
          'circle-color': '#c35423',
          'circle-opacity': 0.16,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#c35423',
          'circle-stroke-opacity': 0.55,
        },
      });
      instance.addLayer({
        id: SELECTED_PIN_LAYER, type: 'circle', source: MEMBER_SOURCE,
        filter: ['==', ['get', 'memberIndex'], -1],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 10, 6, 13],
          'circle-color': '#c35423',
          'circle-stroke-width': 3.5,
          'circle-stroke-color': '#ffffff',
        },
      });
    }
    const click = (event: mapboxgl.MapMouseEvent) => {
      if (fromMarker(event)) return;
      const feature = memberFeaturesAt(instance, event.point)[0];
      const member = members[Number(feature?.properties?.memberIndex)];
      if (feature && member && filteredMembers.includes(member)) selectMember(member);
      else setFeatured(null);
    };
    instance.on('click', click);
    return () => { instance.off('click', click); };
  }, [filteredMembers, members, mapReady, selectMember]);

  // Hover feedback: enlarge the pin under the pointer and show a pointer cursor.
  useEffect(() => {
    const instance = map.current;
    if (!mapReady || !instance) return;
    const setHover = (index: number | null) => {
      if (hoveredPin.current === index) return;
      if (hoveredPin.current !== null) instance.setFeatureState({ source: MEMBER_SOURCE, id: hoveredPin.current }, { hover: false });
      hoveredPin.current = index;
      if (index !== null) instance.setFeatureState({ source: MEMBER_SOURCE, id: index }, { hover: true });
    };
    const move = (event: mapboxgl.MapMouseEvent) => {
      const feature = memberFeaturesAt(instance, event.point)[0];
      const index = feature ? Number(feature.properties?.memberIndex) : NaN;
      const hit = Number.isInteger(index) ? index : null;
      setHover(hit);
      if (!placingRef.current) instance.getCanvas().style.cursor = hit === null ? '' : 'pointer';
    };
    const leave = () => {
      setHover(null);
      if (!placingRef.current) instance.getCanvas().style.cursor = '';
    };
    instance.on('mousemove', move);
    instance.on('mouseout', leave);
    return () => { instance.off('mousemove', move); instance.off('mouseout', leave); };
  }, [mapReady]);

  // Open the default featured member's pin on arrival so the map starts with a person, not an empty
  // globe. Falls back to a random member if that person isn't on the map.
  useEffect(() => {
    if (featuredPicked.current || !mapReady || loading || dataError || selected || isPlacing) return;
    const candidates = filteredMembers.filter(hasCoordinates);
    if (!candidates.length) return;
    featuredPicked.current = true;
    const member = candidates.find(isDefaultFeatured) ?? candidates[Math.floor(Math.random() * candidates.length)];
    setFeatured(member);
    // Push the pin below center so the card above it has room.
    map.current?.flyTo({ center: [member.user_location_y, member.user_location_x], zoom: 3, offset: [0, 110], speed: 0.7, curve: 1.4, essential: false });
  }, [mapReady, loading, dataError, selected, isPlacing, filteredMembers]);

  useEffect(() => { setCalloutElement(document.createElement('div')); }, []);

  useEffect(() => {
    const instance = map.current;
    if (!mapReady || !instance || !calloutElement || !focusedOnMap || isPlacing) return;
    calloutElement.className = styles.callout;
    // Mapbox defaults custom markers to role="img", which would hide the card's buttons from assistive tech.
    calloutElement.setAttribute('role', 'group');
    calloutElement.setAttribute('aria-label', `${featured && !selected ? 'Featured member' : 'Selected member'}: ${focusedOnMap.full_name || 'Community member'}`);
    const marker = new mapboxgl.Marker({ element: calloutElement, anchor: 'bottom', offset: [0, -24] })
      .setLngLat([focusedOnMap.user_location_y, focusedOnMap.user_location_x])
      .addTo(instance);
    return () => { marker.remove(); };
  }, [mapReady, calloutElement, focusedOnMap, isPlacing, featured, selected]);

  useEffect(() => {
    if (!featured) return;
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') setFeatured(null); };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [featured]);

  useEffect(() => {
    const instance = map.current;
    if (!mapReady || !instance) return;
    const index = focusedOnMap ? members.indexOf(focusedOnMap) : -1;
    // Only change two filters on selection; avoid rebuilding the source or animating every frame.
    const filter: mapboxgl.FilterSpecification = ['==', ['get', 'memberIndex'], index];
    if (instance.getLayer(SELECTED_HALO_LAYER)) instance.setFilter(SELECTED_HALO_LAYER, filter);
    if (instance.getLayer(SELECTED_PIN_LAYER)) instance.setFilter(SELECTED_PIN_LAYER, filter);
  }, [focusedOnMap, members, mapReady]);

  const chooseLocation = useCallback((latitude: number, longitude: number) => {
    setCoordinates([latitude, ((longitude + 180) % 360 + 360) % 360 - 180]);
    setIsPlacing(false);
    setFormError('');
    setFormVisible(true);
  }, []);

  useEffect(() => {
    placingRef.current = isPlacing;
    const instance = map.current;
    if (!instance || !isPlacing || !authorized || hasMarker) return;
    const click = (event: mapboxgl.MapMouseEvent) => {
      if (fromMarker(event)) return;
      if (memberFeaturesAt(instance, event.point).length) return;
      chooseLocation(event.lngLat.lat, wrapLongitude(event.lngLat.lng));
    };
    instance.getCanvas().style.cursor = 'crosshair';
    instance.on('click', click);
    return () => {
      instance.off('click', click);
      instance.getCanvas().style.cursor = '';
    };
  }, [isPlacing, authorized, hasMarker, chooseLocation]);

  useEffect(() => {
    if (coordinates && map.current) {
      draftMarker.current = new mapboxgl.Marker({ color: '#c35423' })
        .setLngLat([coordinates[1], coordinates[0]])
        .addTo(map.current);
    }
    return () => { draftMarker.current?.remove(); draftMarker.current = null; };
  }, [coordinates]);

  const beginPlacement = async () => {
    if (!authorized || !mapReady || pending) return;
    setPending(true);
    setNotice('');
    try {
      const exists = await getUserDataExists();
      setHasMarker(exists);
      if (exists) { setNotice('You already have a pin. Remove it first to choose a new location.'); return; }
      setSelected(null);
      setFeatured(null);
      setSidebarOpen(false);
      setIsPlacing(true);
    } catch {
      setNotice('We couldn’t check your profile. Please try again.');
    } finally {
      setPending(false);
    }
  };

  const closeForm = () => {
    if (pending) return;
    setFormVisible(false);
    setCoordinates(null);
    setFormError('');
  };

  const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authorized || !coordinates || pending) return;
    setPending(true);
    setFormError('');
    try {
      if (await getUserDataExists()) {
        setHasMarker(true);
        setFormError('You already have a pin. Close this form and remove it before adding a new one.');
        return;
      }
      const description = research === 'Other' ? otherResearch.trim() : "'Other' research type. Currently disabled.";
      const researchTag = research === 'Other' ? description : research;
      // The database stores latitude in x and longitude in y; keep that existing contract.
      await addData(fullName.trim(), coordinates[0], coordinates[1], title.trim(), description, researchTag, linkedinLink.trim(), summary.trim());
      const [exists, data] = await Promise.all([getUserDataExists(), getAllMarkerUserData()]);
      // The existing action logs insert failures, so confirm the row exists before showing success.
      if (!exists) throw new Error('Profile was not saved.');
      setHasMarker(true);
      if (data) setMembers(normalizeMembers(data));
      else setDataError('Your profile was saved, but the community list needs a refresh.');
      setFormVisible(false);
      setCoordinates(null);
      setNotice('Your pin is live. Welcome to the community.');
      setFullName(''); setTitle(''); setResearch(''); setOtherResearch(''); setLinkedInLink(''); setSummary('');
    } catch {
      setFormError('We couldn’t save your profile. Your details are still here; please try again.');
    } finally {
      setPending(false);
    }
  };

  const deleteProfile = async () => {
    if (!authorized || !hasMarker || pending) return;
    setPending(true);
    setFormError('');
    try {
      await removeData();
      setHasMarker(false);
      setSelected(null);
      setDeleteVisible(false);
      setNotice('Your pin has been removed. You can add a new one whenever you’re ready.');
      const data = await getAllMarkerUserData();
      if (data) setMembers(normalizeMembers(data));
      else setDataError('Your pin was removed, but the community list needs a refresh.');
    } catch {
      setFormError('We couldn’t remove your pin. Please try again.');
    } finally {
      setPending(false);
    }
  };

  const contributionControl = authorized ? (
    hasMarker ? <button className={styles.secondaryButton} onClick={() => { setFormError(''); setDeleteVisible(true); }} disabled={pending}><Trash2 size={16} /> Remove my pin</button>
      : <button className={styles.primaryButton} onClick={() => void beginPlacement()} disabled={loading || pending || !mapReady || isPlacing}>{pending ? <LoaderCircle size={17} className={styles.spin} /> : <Plus size={17} />} Add your pin</button>
  ) : <a className={styles.primaryButton} href="/login"><Plus size={17} /> Join the map <ArrowUpRight size={16} /></a>;

  const callout = calloutElement && focusedOnMap && !isPlacing ? createPortal(
    featured && !selected ? (
      <div className={styles.featuredCard}>
        <div className={styles.featuredTop}>
          <span className={styles.featuredEyebrow}><Sparkles size={12} /> Featured member</span>
          <button className={styles.featuredDismiss} aria-label="Dismiss featured member" onClick={() => setFeatured(null)}><X size={15} /></button>
        </div>
        <div className={styles.featuredPerson}>
          <MemberAvatar member={featured} className={styles.featuredAvatar} />
          <span className={styles.memberText}><strong>{featured.full_name || 'Community member'}</strong><span>{memberSubtitle(featured)}</span></span>
        </div>
        {featured.summary && <p className={styles.featuredSummary}>{featured.summary}</p>}
        <button className={styles.featuredAction} onClick={() => selectMember(featured)}>View profile <ChevronRight size={16} /></button>
      </div>
    ) : (
      <button className={styles.pinLabel} aria-label={`Open profile for ${focusedOnMap.full_name || 'community member'}`} onClick={() => setSidebarOpen(true)}>
        <MemberAvatar member={focusedOnMap} className={styles.pinLabelAvatar} />
        <span>{focusedOnMap.full_name || 'Community member'}</span>
      </button>
    ),
    calloutElement,
  ) : null;

  return (
    <div className={styles.workspace}>
      {sidebarOpen && <button className={styles.sidebarBackdrop} aria-label="Close community panel" onClick={() => setSidebarOpen(false)} />}
      <aside ref={sidebar} id="community-panel" className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`} aria-label="Community explorer" role={isMobile && sidebarOpen ? 'dialog' : undefined} aria-modal={isMobile && sidebarOpen ? true : undefined}>
        <div className={styles.sidebarHeading}>
          <span className={styles.eyebrow}><span className={styles.liveDot} /> Community map</span>
          <button className={`${styles.iconButton} ${styles.mobileClose}`} aria-label="Close community panel" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
        </div>
        {selected ? (
          <div className={styles.profile}>
            <button className={styles.backButton} onClick={() => setSelected(null)}><ArrowLeft size={16} /> Back to community</button>
            <div className={styles.profileAvatar}>{safeWebUrl(selected.avatar_url) ? <img src={safeWebUrl(selected.avatar_url)} alt="" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : null}<span>{initials(selected.full_name)}</span></div>
            <h1 ref={profileHeading} tabIndex={-1} className={styles.profileName}>{selected.full_name}</h1>
            {selected.user_occupation && <p className={styles.occupation}>{selected.user_occupation}</p>}
            <span className={styles.researchTag}>{selected.user_research_tag || 'Community member'}</span>
            <div className={styles.profileSection}><h2>About</h2><p>{selected.summary || 'This member hasn’t added a summary yet.'}</p></div>
            {selected.user_research_description && selected.user_research_description !== "'Other' research type. Currently disabled." && selected.user_research_description !== selected.user_research_tag && <div className={styles.profileSection}><h2>Research</h2><p>{selected.user_research_description}</p></div>}
            <div className={styles.profileSection}>
              <h2>On the map</h2>
              <div className={styles.locationRow}>
                <p className={styles.location}><MapPin size={15} /> {hasCoordinates(selected) ? formatCoordinates(selected.user_location_x, selected.user_location_y) : 'Location unavailable'}</p>
                {hasCoordinates(selected) && mapReady && <button className={styles.textButton} onClick={() => showOnMap(selected)}><LocateFixed size={14} /> Show on map</button>}
              </div>
            </div>
            <div className={styles.contactLinks}>
              {safeWebUrl(selected.linked_in_link) && <a className={styles.primaryButton} href={safeWebUrl(selected.linked_in_link)} target="_blank" rel="noopener noreferrer">LinkedIn profile <ArrowUpRight size={16} /></a>}
              {selected.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(selected.email) && <a className={styles.secondaryButton} href={`mailto:${selected.email}`}><Mail size={16} /> Email {selected.full_name?.split(' ')[0]}</a>}
            </div>
          </div>
        ) : (
          <>
            <div className={styles.intro}><h1>Meet the community.</h1><p>Find the people rethinking social science, one connection at a time.</p></div>
            <div className={styles.filters}>
              <label className={styles.search}><Search size={17} /><input aria-label="Search people, research, or occupation" placeholder="Search people or research" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}</label>
              <label className={styles.fieldLabel}><span className={styles.visuallyHidden}>Research area</span><span className={styles.selectWrap}><select value={field} onChange={(event) => setField(event.target.value)}><option value="">All research areas</option>{fields.map((name) => <option key={name} value={name}>{name}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></label>
            </div>
            <div className={styles.resultHeading}><span aria-live="polite">{loading ? 'Loading community…' : `${filteredMembers.length} ${filteredMembers.length === 1 ? 'person' : 'people'}`}</span>{(query || field) && !loading && <button className={styles.textButton} onClick={() => { setQuery(''); setField(''); }}>Reset</button>}</div>
            <div ref={memberList} className={styles.memberList} aria-label="Member list" aria-busy={loading}>
              {loading ? <div className={styles.emptyState}><LoaderCircle size={24} className={styles.spin} /><p>Finding your community…</p></div> : dataError ? <div className={styles.emptyState}><p>{dataError}</p><button className={styles.secondaryButton} onClick={() => void loadMembers()}>Try again</button></div> : filteredMembers.length === 0 ? <div className={styles.emptyState}><Users size={27} /><h2>{members.length ? 'No matches yet' : 'The map starts with you'}</h2><p>{members.length ? 'Try a different name or research area.' : 'Add your pin and help this community grow.'}</p>{(query || field) && <button className={styles.secondaryButton} onClick={() => { setQuery(''); setField(''); }}>Clear filters</button>}</div> : visibleMembers.map((member, index) => (
                <button key={`${member.email}-${index}`} className={`${styles.memberCard} ${member === featured ? styles.memberCardFeatured : ''}`} onClick={() => selectMember(member)}>
                  <MemberAvatar member={member} /><span className={styles.memberText}><strong>{member.full_name || 'Community member'}</strong><span>{memberSubtitle(member)}</span></span><ChevronRight size={16} />
                </button>
              ))}
              {!loading && !dataError && filteredMembers.length > 0 && <div ref={loadMoreTrigger} className={styles.listPagination}>
                <p aria-live="polite">Showing {visibleMembers.length} of {filteredMembers.length} people</p>
                {hasMoreMembers && <button className={styles.secondaryButton} onClick={() => setVisibleCount((count) => count + MEMBER_PAGE_SIZE)}>Load more members</button>}
              </div>}
            </div>
          </>
        )}
        <div className={styles.sidebarFooter}><p>{authorized ? hasMarker ? 'You’re part of this community.' : 'Your perspective belongs here.' : 'Explore freely. Sign in to add yourself.'}</p>{contributionControl}</div>
      </aside>

      <section className={styles.mapRegion} aria-label="Interactive community map">
        <div ref={mapContainer} className={styles.mapCanvas} />
        {mapReady && !loading && pinnedCount > 0 && <div className={styles.mapLabel}><span className={styles.liveDot} /><span><strong>{pinnedCount}</strong> {pinnedCount === 1 ? 'person' : 'people'} on the map</span></div>}
        {!mapReady && !mapError && <div className={styles.mapLoading} role="status"><LoaderCircle size={25} className={styles.spin} /><span>Opening the world…</span></div>}
        {mapError && <div className={styles.mapUnavailable} role="status"><Globe2 size={34} /><h2>A connection away.</h2><p>{mapError}</p><button className={styles.secondaryButton} onClick={() => { setSelected(null); setSidebarOpen(true); }}>Browse the community</button></div>}
        {notice && <div className={styles.notice} role="status"><Check size={18} /><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={17} /></button></div>}
        {isPlacing ? (
          <>
            <div className={styles.crosshair} aria-hidden="true"><Plus size={30} strokeWidth={1.4} /></div>
            <div className={styles.placementPanel}><span className={styles.placementIcon}><MapPin size={21} /></span><div><strong>Find your place</strong><p>Tap a location, or move the map and use its center.</p></div><div className={styles.placementActions}><button className={styles.secondaryButton} onClick={() => { setIsPlacing(false); setCoordinates(null); }}>Cancel</button><button className={styles.primaryButton} onClick={() => { const center = map.current?.getCenter(); if (center) chooseLocation(center.lat, center.lng); }}>Use map center</button></div></div>
          </>
        ) : <button className={styles.resetView} onClick={() => map.current?.flyTo({ ...WORLD_VIEW, bearing: 0, pitch: 0, essential: false })} disabled={!mapReady}><Compass size={16} /> World view</button>}
      </section>
      {callout}

      {!isPlacing && <div className={styles.mobileToolbar}><button className={styles.secondaryButton} aria-controls="community-panel" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen((open) => !open)}><Users size={18} /> People <span className={styles.count}>{members.length}</span></button>{contributionControl}</div>}

      <Dialog header="Put your perspective on the map" visible={formVisible} onHide={closeForm} modal draggable={false} resizable={false} blockScroll closable={!pending} closeOnEscape={!pending} className={styles.dialog} maskClassName={styles.dialogMask}>
        <form onSubmit={submitProfile} className={styles.form}>
          <p className={styles.formIntro}>What are you exploring, and who would you like to connect with? A thoughtful question is a place to begin.</p>
          {coordinates && <div className={styles.locationPreview}><MapPin size={19} /><div><strong>Your selected location</strong><span>{formatCoordinates(coordinates[0], coordinates[1])}</span></div><button type="button" disabled={pending} onClick={() => { closeForm(); setIsPlacing(true); }}>Change</button></div>}
          <div className={styles.formGrid}>
            <label>Full name <span>*</span><input name="name" autoComplete="name" required value={fullName} disabled={pending} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" /></label>
            <label>Occupation / title <span>*</span><input name="occupation" autoComplete="organization-title" required value={title} disabled={pending} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Sociology student" /></label>
            <label>Research area <span>*</span><select name="research" required value={research} disabled={pending} onChange={(event) => setResearch(event.target.value)}><option value="" disabled>Select your area</option>{ResearchType.map((type) => <option key={type.code} value={type.code}>{type.name}</option>)}</select></label>
            <label>LinkedIn <small>Optional</small><input name="linkedin" type="url" inputMode="url" value={linkedinLink} disabled={pending} onChange={(event) => setLinkedInLink(event.target.value)} placeholder="https://linkedin.com/in/…" /></label>
          </div>
          {research === 'Other' && <label>Your research area <span>*</span><input name="other-research" required value={otherResearch} disabled={pending} onChange={(event) => setOtherResearch(event.target.value)} placeholder="Tell us your field" /></label>}
          <label>A little about you <span>*</span><textarea name="summary" aria-describedby="profile-story-help" required rows={5} value={summary} disabled={pending} onChange={(event) => setSummary(event.target.value)} placeholder="I’m exploring… I can share… I’d like to connect with…" /></label>
          <p id="profile-story-help" className={styles.formNote}>Share your affiliation if applicable, the communities or local contexts that inform your work, a project or teaching interest, and the expertise you can offer or collaboration you’re seeking.</p>
          <p className={styles.formNote}>Your profile, selected location, and account email will be visible to the community.</p>
          {formError && <p className={styles.formError} role="alert">{formError}</p>}
          <div className={styles.formActions}><button type="button" className={styles.secondaryButton} disabled={pending} onClick={closeForm}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={pending}>{pending ? <LoaderCircle size={17} className={styles.spin} /> : <MapPin size={17} />}{pending ? 'Saving your profile…' : 'Add me to the map'}</button></div>
        </form>
      </Dialog>
      <Dialog header="Remove your pin?" visible={deleteVisible} onHide={() => { if (!pending) setDeleteVisible(false); }} modal draggable={false} resizable={false} blockScroll closable={!pending} closeOnEscape={!pending} className={`${styles.dialog} ${styles.confirmDialog}`} maskClassName={styles.dialogMask}>
        <p className={styles.formIntro}>Your profile will be removed from the community map. You can add a new pin later.</p>
        {formError && <p className={styles.formError} role="alert">{formError}</p>}
        <div className={styles.formActions}><button className={styles.secondaryButton} disabled={pending} onClick={() => setDeleteVisible(false)} autoFocus>Keep my pin</button><button className={styles.dangerButton} disabled={pending} onClick={() => void deleteProfile()}>{pending ? <LoaderCircle size={16} className={styles.spin} /> : <Trash2 size={16} />}{pending ? 'Removing…' : 'Remove pin'}</button></div>
      </Dialog>
    </div>
  );
}
