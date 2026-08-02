import { TavilySearch } from "@langchain/tavily";

const searchTool = new TavilySearch({
  topic: "general",
  maxResults: 5,
  includeImages: true,
});

export default searchTool;