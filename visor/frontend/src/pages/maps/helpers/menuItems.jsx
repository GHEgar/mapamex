/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react';
import Icon from '@components/Icon';
import BaseMapList from '@mapsComponents/BaseMapList';
import SearchMenu from '@mapsComponents/SearchMenu';
import ThemeMenu from '@mapsComponents/ThemeMenu';
import EventoMenu from '@mapsComponents/EventoMenu';
import EventoIconButton from '@mapsComponents/EventoIconButton';
import ToolsMenu from '@mapsComponents/ToolsMenu';
import { SIDER_TRANSITION_TIMING } from '@constants/sider';
import { themeHasUnseenBadge } from '@pages/maps/helpers/badgeHelpers';

const THEME_ICON_MAP = {
    'General': 'base_layers',
    'Demografía': 'demografia',
    'Salud': 'salud',
    'Economía': 'economia',
    'Educación': 'educacion',
    'Recursos y calidad de vida': 'recursos',
    'Recursos y Calidad de Vida': 'recursos',
    'Desarrollo social': 'desarrollo',
    'Desarrollo Social': 'desarrollo',
    'Seguridad': 'seguridad',
    'Seguridad y Protección Ciudadana': 'seguridad',
    'Gobierno y ciudadanía': 'gobierno',
    'Gobierno y Ciudadanía': 'gobierno',
    'Raster (Clima)': 'raster',
    'Mundial': 'mundial',
    'Territorio': 'territorio',
    'Electoral': 'electoral',
};

const MenuButton = ({ icon, imageUrl, label, isHovered, hasActiveLayers = false, isMenuOpen = false, categoryId = null, iconOverrides = null, hasUnseenBadge = false, isRow = false }) => {
    const [isHovering, setIsHovering] = useState(false);

    const iconName = categoryId || icon;
    const iconState = (hasActiveLayers || isHovering || isMenuOpen) ? 'hover' : 'normal';
    const stateImageUrl = iconOverrides?.[iconState] || imageUrl;
    const isActiveText = hasActiveLayers || isHovering || isMenuOpen;

    if (isRow) {
        return (
            <div
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-colors duration-300 hover:bg-black/5 ${isMenuOpen ? 'bg-primary-deep/10' : ''}`}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            >
                <span className="relative inline-flex shrink-0">
                    {stateImageUrl ? (
                        <img src={stateImageUrl} alt={label || ''} className="size-7 shrink-0 object-contain" />
                    ) : (
                        <Icon name={iconName} state={iconState} className="size-7 shrink-0" />
                    )}
                    {hasUnseenBadge && (
                        <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-secondary ring-2 ring-white" />
                    )}
                </span>
                <span className={`w-full text-[11px]/[14px] font-sans text-center truncate ${isActiveText ? 'font-bold text-primary' : 'font-medium text-graphite'}`}>
                    {label}
                </span>
            </div>
        );
    }

    return (
        <div
            className={`
                flex items-center gap-3 py-2 px-2 w-full hover:bg-black/5 transition-all duration-500 rounded-2xl
                ${isMenuOpen ? 'bg-primary-deep/10' : ''}
            `}
            style={{ transitionTimingFunction: SIDER_TRANSITION_TIMING }}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
        >
            <span className="relative inline-flex shrink-0 ml-1.5">
                {stateImageUrl ? (
                    <img
                        src={stateImageUrl}
                        alt={label || ''}
                        className="size-8 shrink-0 object-contain"
                    />
                ) : (
                    <Icon
                        name={iconName}
                        state={iconState}
                        className="size-8 shrink-0"
                    />
                )}
                {hasUnseenBadge && (
                    <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-secondary ring-2 ring-white" />
                )}
            </span>
            <span
                className={`
                    transition-all duration-500 truncate whitespace-nowrap font-sans ml-8
                    ${!isHovered ? 'opacity-0 w-0' : 'opacity-100 w-auto'}
                    ${(hasActiveLayers || isHovering || isMenuOpen) ? 'font-bold text-primary' : 'font-medium'}
                `}
            >
                {label}
            </span>
        </div>
    );
};

const createBaseItems = ({ isHovered, activeLayerIds, onToggleLayer, toggleMeasurementTools, toggleAnnotationTools, toolsButtonRef, areMeasurementToolsVisible, areAnnotationToolsVisible, baseRow = false, trioRowRef = null }) => [
    {
        id: 'search',
        hasMenu: true,
        tooltip: 'Buscador por capas',
        panelPositionAnchorRef: baseRow ? trioRowRef : null,
        menuContent: ({ closeButton } = {}) => <SearchMenu onToggleLayer={onToggleLayer} activeLayerIds={activeLayerIds} closeButton={closeButton} />,
        renderComponent: ({ isMenuOpen }) => (
            <MenuButton
                icon="search"
                label="Buscador"
                isHovered={isHovered}
                isMenuOpen={isMenuOpen}
                isRow={baseRow}
            />
        )
    }, {
        id: 'tools',
        hasMenu: true,
        tooltip: 'Herramientas',
        panelPositionAnchorRef: baseRow ? trioRowRef : null,
        ref: toolsButtonRef,
        menuContent: ({ close, closeButton } = {}) => (
            <ToolsMenu
                close={close}
                closeButton={closeButton}
                toggleMeasurementTools={toggleMeasurementTools}
                toggleAnnotationTools={toggleAnnotationTools}
                areMeasurementToolsVisible={areMeasurementToolsVisible}
                areAnnotationToolsVisible={areAnnotationToolsVisible}
            />
        ),
        renderComponent: ({ isMenuOpen }) => (
            <MenuButton
                icon="tools"
                label="Herramientas"
                isHovered={isHovered}
                hasActiveLayers={areMeasurementToolsVisible}
                isMenuOpen={isMenuOpen}
                isRow={baseRow}
            />
        )
    }, {
        id: 'basemaps',
        hasMenu: true,
        tooltip: 'Mapas Base',
        panelPositionAnchorRef: baseRow ? trioRowRef : null,
        menuContent: ({ closeButton } = {}) => <BaseMapList closeButton={closeButton} />,
        renderComponent: ({ isMenuOpen }) => (
            <MenuButton
                icon="basemaps"
                label="Mapas base"
                isHovered={isHovered}
                isMenuOpen={isMenuOpen}
                isRow={baseRow}
            />
        )
    }
];

const getAllDescendantIds = (layer) => {
    let ids = [];

    if (layer.children && layer.children.length > 0) {
        for (const child of layer.children) {
            ids.push(child.id);
            ids = ids.concat(getAllDescendantIds(child));
        }
    }

    return ids;
};

const hasActiveChildLayers = (category, activeLayerIds) => {
    const descendantIds = getAllDescendantIds(category);
    return descendantIds.some(id => activeLayerIds.includes(id));
};

const createCategoryItems = ({ isHovered, activeLayerIds, onToggleLayer, layers = [], isBadgeSeen, activeEstado }) =>
    layers.filter(c => !c.hiddenInMenu && (!c.cveEnt || c.cveEnt === activeEstado)).map(category => {
        const hasActiveLayers = hasActiveChildLayers(category, activeLayerIds);
        const hasUnseenBadge = typeof isBadgeSeen === 'function'
            && themeHasUnseenBadge(category, isBadgeSeen);
        const themeIcon = THEME_ICON_MAP[category.label] || 'layers';

        return {
            id: category.id,
            hasMenu: true,
            icon: themeIcon,
            tooltip: category.label,
            menuContent: ({ closeButton } = {}) => (
                <ThemeMenu
                    theme={category}
                    activeLayerIds={activeLayerIds}
                    onToggleLayer={onToggleLayer}
                    closeButton={closeButton}
                />
            ),
            renderComponent: ({ isMenuOpen }) => (
                <MenuButton
                    icon={themeIcon}
                    imageUrl={category.iconUrl}
                    iconOverrides={category.iconOverrides || null}
                    label={category.label}
                    isHovered={isHovered}
                    hasActiveLayers={hasActiveLayers}
                    isMenuOpen={isMenuOpen}
                    hasUnseenBadge={hasUnseenBadge}
                />
            )
        };
    });

const createEventoItems = ({ isHovered, activeLayerIds, onToggleLayer, eventos = [] }) =>
    eventos.map((evento) => ({
        id: `evento-${evento.id}`,
        hasMenu: true,
        tooltip: evento.titulo,
        menuContent: ({ closeButton } = {}) => (
            <EventoMenu
                evento={evento}
                activeLayerIds={activeLayerIds}
                onToggleLayer={onToggleLayer}
                closeButton={closeButton}
            />
        ),
        renderComponent: ({ isMenuOpen }) => (
            <EventoIconButton
                iconoUrl={evento.iconoUrl}
                imagenUrl={evento.imagenUrl}
                titulo={evento.titulo}
                isMenuOpen={isMenuOpen}
                isHovered={isHovered}
            />
        ),
    }));

export const createMenuItems = (props) => {
    return [
        ...createBaseItems(props),
        ...createEventoItems(props),
        ...createCategoryItems(props)
    ];
};

export const BASE_ITEMS_COUNT = 3;