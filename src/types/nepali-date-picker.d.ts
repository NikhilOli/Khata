declare module "@anuz-pandey/nepali-date-picker" {
  interface NepaliDatePickerConfig {
    onChange?: (dateString: string) => void;
    [key: string]: any;
  }

  class NepaliDatePicker {
    constructor(selector: string, config?: NepaliDatePickerConfig);
  }

  export default NepaliDatePicker;
}
