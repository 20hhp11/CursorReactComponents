import { useTranslation } from '../hooks/useTranslation';
import { usePosStateManager } from '@/contexts/PosStateManagerContext';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { EventParameters } from '../../../Flows/BusinessFlowActionEntitiesDataModel';
import { useLanguage } from '../contexts/LanguageContext';

interface CategoryButtonProps {
  icon: string;
  height?: number;
  minWidth: number;
  label: string;
  isSelected?: boolean;
  onClick: () => void;
}

const CategoryButton = ({
  icon,
  height,
  minWidth,
  label,
  isSelected,
  onClick
}: CategoryButtonProps) => {
  const { language } = useLanguage();
  const { languageFontClass } = useTranslation(language);

  const baseClasses =
    'flex p-3 flex-col justify-center items-center gap-4 rounded transition-all duration-150 ease-in-out outline-none';

  const stateClasses = isSelected
    ? 'bg-[#BC852E] active:bg-[#BC852E]/90 active:scale-95'
    : 'bg-[#E4CEAB] active:bg-[#BC852E] active:scale-95';

  return (
    <button
      onClick={() => onClick()}
      className={`${baseClasses} ${stateClasses}`}
      style={{
        border: 'none',
        outline: 'none',
        ...(height
          ? { height: `${height}px`, minHeight: `${height}px` }
          : { height: '100%' }),
        width: '100%',
        minWidth: `${minWidth}px`
      }}
    >
      <img
        src={icon}
        alt={label}
        className="w-full h-[80px] flex-shrink-0 object-contain"
      />
      <div className="flex flex-col items-center">
        <span
          className={`text-alhatab-text-default truncate w-full text-center font-bold text-[20px] leading-[24px] ${languageFontClass}`}
        >
          {label}
        </span>
      </div>
    </button>
  );
};

interface CategoryButtonsProps {
  categoryId?: string;
  vertical?: boolean;
  onClick?: (category: EventParameters.ProductCategory) => void;
}

type CategoryExtraParams = {
  icon?: string;
  localizedLabel?: string;
};

export default function CategoryButtons({
  categoryId,
  vertical = false,
  onClick
}: CategoryButtonsProps) {
  const {
    state: { categories },
    callBusinessFlow,
    getAssetUrl
  } = usePosStateManager();
  const { language } = useLanguage();
  const { t } = useTranslation(language);

  const handleCategoryClick = (category: EventParameters.ProductCategory) => {
    onClick?.(category);

    if (category.actionId) {
      callBusinessFlow({ event: category.actionId as CustomEvents });
    }
  };

  const extraParametersMap: Record<string, CategoryExtraParams> = {
    [CustomEvents.ProductCatalogHotDrinksAction]: {
      icon: getAssetUrl('hot_drinks.webp'),
      localizedLabel: t(language, 'hotDrinks')
    },
    [CustomEvents.ProductCatalogColdDrinksAction]: {
      icon: getAssetUrl('cold_drinks.webp'),
      localizedLabel: t(language, 'coldDrinks')
    },
    [CustomEvents.ProductCatalogPastryAction]: {
      icon: getAssetUrl('pastry.webp'),
      localizedLabel: t(language, 'pastry')
    }
  };

  return (
    <div
      className={`flex items-start gap-4 w-full overflow-auto ${vertical ? 'flex-col flex-1 h-full' : 'mb-4 overflow-auto'}`}
    >
      {categories.map((category) => {
        const actionId = category.actionId;
        const categoryName =
          language === 'ar' ? category.name : category.translatedName;
        const extraParams = actionId ? extraParametersMap[actionId] : undefined;
        const categoryImage = category.image
          ? 'data:image/jpeg;base64,' + category.image
          : extraParams?.icon;

        return (
          <CategoryButton
            key={category.actionId}
            icon={categoryImage || ''}
            height={vertical ? undefined : 160}
            minWidth={200}
            label={categoryName || extraParams?.localizedLabel || ''}
            isSelected={categoryId === category.actionId}
            onClick={() => {
              if (actionId) {
                handleCategoryClick(category);
              } else {
                console.error(
                  `Action ID is empty for category: ${categoryName}`
                );
              }
            }}
          />
        );
      })}
    </div>
  );
}
