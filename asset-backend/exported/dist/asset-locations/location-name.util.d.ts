export declare const LOCATION_NAME_MAX_LENGTH = 50;
export declare const LOCATION_NAME_PATTERN: RegExp;
export declare const LOCATION_NAME_REQUIRED_MESSAGE = "Location name is required.";
export declare const LOCATION_NAME_TOO_LONG_MESSAGE = "Location name cannot exceed 50 characters.";
export declare const LOCATION_NAME_INVALID_CHARS_MESSAGE = "Location name can only contain letters, numbers, spaces and . , & ' ( ) / -";
export declare const LOCATION_NAME_DUPLICATE_MESSAGE = "This location name already exists. Please enter a different location name.";
export declare const LOCATION_TYPE_DUPLICATE_MESSAGE = "This location type name is already assigned to another location type. Please enter a different name.";
export declare const LOCATION_NAME_DUPLICATE_OTHER_MESSAGE = "This location name is already assigned to another location. Please enter a different name.";
export declare function checkLocationName(raw: unknown): {
    name: string;
} | {
    error: string;
};
export declare function validateLocationName(raw: unknown): string;
export declare function sameLocationNameWhere(name: string): import("typeorm").FindOperator<any>;
