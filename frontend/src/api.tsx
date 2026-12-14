import axios from "axios"
import { CompanyBalanceSheet, CompanyCashFlow, CompanyHistoricalDividend, CompanyIncomeStatement, CompanyKeyMetrics, CompanyProfile, CompanySearch, CompanyTenK } from "./company"

interface SearchResponse {
  data: CompanySearch[]
}

const marketUrl = (resource: string, query: string) =>
  "/.netlify/functions/market-data?" + new URLSearchParams({ resource, query }).toString()

export const searchCompanies = async (query: string) => {
  try {
    // Axios performs an HTTP GET request, returning a promise.
    // The response type is explicitly declared as SearchResponse, which is a structure we defined.
    const response = await axios.get<SearchResponse>(
      marketUrl("search", query)
    )
    return response
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error while fetching company search: ", error.message)
      return error.message
    }
    console.error("Unexpected error during company search: ", error)
    return "An unexpected error occurred during the company search."
  }
}

export const getCompanyProfile = async (query: string) => {
  try {
    const response = await axios.get<CompanyProfile[]>(
      marketUrl("profile", query)
    )
    return response
  } catch (error: any) {
    
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getKeyMetrics = async (query: string) => {
  try {
    const response = await axios.get<CompanyKeyMetrics[]>(
      marketUrl("key-metrics-ttm", query)
    )
    return response
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getIncomeStatement = async (query: string) => {
  try {
    const response = await axios.get<CompanyIncomeStatement[]>(
      marketUrl("income-statement", query)
    )
    return response
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getBalanceSheet = async (query: string) => {
  try {
    const response = await axios.get<CompanyBalanceSheet[]>(
      marketUrl("balance-sheet-statement", query)
    )
    return response
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getCashFlow = async (query: string) => {
  try {
    const response = await axios.get<CompanyCashFlow[]>(
      marketUrl("cash-flow-statement", query)
    )
    return response 
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getTenK  = async (query: string) => {
  try {
    const response = await axios.get<CompanyTenK[]>(
      marketUrl("sec_filings", query)
    )
    return response 
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}

export const getHistoricalDividend  = async (query: string) => {
  try {
    const response = await axios.get<CompanyHistoricalDividend>(
      marketUrl("stock-dividend", query)
    )
    return response 
  } catch (error: any) {
    console.error("Error occurred while fetching the company profile: ", error.message)
  }
}