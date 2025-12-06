class DateRange {
  constructor(start, end){
    this.startDate = start ? new Date(start) : null;
    this.endDate = end ? new Date(end) : null;
  }

  get hasDateRange() {
    return !!(this.startDate && this.endDate);
  }

  getDateFilter(){
    return this.hasDateRange ? { gte: this.startDate, lte: this.endDate } : undefined;
  }

  getDaysDifference() {
    if(!this.hasDateRange) return 0;
    return Math.max((this.startDate - this.endDate) / (1000 * 60 * 60 * 24), 1);
  }
}

module.exports = { DateRange };