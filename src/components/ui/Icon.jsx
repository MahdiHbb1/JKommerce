import React from 'react';
import PropTypes from 'prop-types';
import {
  ArrowRight,
  ArrowUpRight,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  Copy,
  Drop,
  Eye,
  Heart,
  House,
  ImageBroken,
  Info,
  List,
  MagnifyingGlass,
  MagnifyingGlassPlus,
  Minus,
  Package,
  Plus,
  ShareNetwork,
  ShieldCheck,
  ShoppingBag,
  ShoppingBagOpen,
  SlidersHorizontal,
  Storefront,
  Trash,
  Truck,
  User,
  WarningCircle,
  X,
} from '@phosphor-icons/react';

const ICONS = {
  search: MagnifyingGlass,
  heart: Heart,
  bag: ShoppingBag,
  bagOpen: ShoppingBagOpen,
  menu: List,
  close: X,
  user: User,
  home: House,
  shop: Storefront,
  quickView: Eye,
  trash: Trash,
  plus: Plus,
  minus: Minus,
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  check: Check,
  checkCircle: CheckCircle,
  warningCircle: WarningCircle,
  info: Info,
  truck: Truck,
  shield: ShieldCheck,
  imageOff: ImageBroken,
  filter: SlidersHorizontal,
  caretDown: CaretDown,
  caretLeft: CaretLeft,
  caretRight: CaretRight,
  zoomIn: MagnifyingGlassPlus,
  copy: Copy,
  share: ShareNetwork,
  drop: Drop,
  package: Package,
};

const Icon = ({ name, size = 20, weight = 'regular', className = '', ...rest }) => {
  const Component = ICONS[name];

  if (!Component) {
    return null;
  }

  return (
    <Component
      size={size}
      weight={weight}
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    />
  );
};

Icon.propTypes = {
  name: PropTypes.oneOf(Object.keys(ICONS)).isRequired,
  size: PropTypes.number,
  weight: PropTypes.oneOf(['thin', 'light', 'regular', 'bold', 'fill', 'duotone']),
  className: PropTypes.string,
};

export default Icon;
