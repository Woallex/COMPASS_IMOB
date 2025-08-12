import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { FilterPropertiesDto } from './dto/filter-properties.dto';
import { AIRecommendationService } from './ia.recomendation.service';
import { PropertyStatus } from '@prisma/client';

@Controller('properties')
export class PropertiesController {
  constructor(
    private readonly propertiesService: PropertiesService,
    private readonly aiRecommendationService: AIRecommendationService,
  ) {}

  @Post('recomendation')
  async recommend(@Body() body: { descripetion: string }) {
  const properties = await this.propertiesService.findAll({ status: PropertyStatus.ACTIVE });
    return this.aiRecommendationService.recommend(properties, body.descripetion);
  }


  @Post()
  create(@Body() createPropertyDto: CreatePropertyDto) {
    return this.propertiesService.create(createPropertyDto);
  }

  @Get()
  findAll(@Query() filters: FilterPropertiesDto) {
    return this.propertiesService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.propertiesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() updatePropertyDto: UpdatePropertyDto) {
    return this.propertiesService.update(id, updatePropertyDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: number) {
    const update = await this.propertiesService.remove(id);
    return{
      message: 'Imóvel exluido com sucesso',
      property: update,
    };
  }
}
