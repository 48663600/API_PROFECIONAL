import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dtos/create-product.dto';
import { UpdateProductDto } from './dtos/update-product.dto';
import { SearchProductsDto } from './dtos/search-products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async create(dto: CreateProductDto) {
    const exists = await this.repo.findOne({ where: { sku: dto.sku } });
    if (exists) {
      throw new ConflictException('El SKU ya existe.');
    }

    if (dto.stock < 0) {
      throw new BadRequestException('El stock no puede ser negativo.');
    }

    const product = this.repo.create({
      ...dto,
      precio: dto.precio.toFixed(2),
    });

    try {
      return await this.repo.save(product);
    } catch (e: any) {
      if (e?.code === '23505') {
        throw new ConflictException('El SKU ya existe.');
      }
      throw e;
    }
  }

  async findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('Producto no encontrado.');
    return found;
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    if (dto.stock !== undefined && dto.stock < 0) {
      throw new BadRequestException('El stock no puede ser negativo.');
    }

    if (dto.sku && dto.sku !== product.sku) {
      const conflict = await this.repo.findOne({ where: { sku: dto.sku } });
      if (conflict) {
        throw new ConflictException('El SKU ya existe.');
      }
    }

    const patch: Partial<Product> = { ...dto } as any;
    if (dto.precio !== undefined) {
      patch.precio = dto.precio.toFixed(2) as any;
    }

    Object.assign(product, patch);

    try {
      return await this.repo.save(product);
    } catch (e: any) {
      if (e?.code === '23505') {
        throw new ConflictException('El SKU ya existe.');
      }
      throw e;
    }
  }

  async remove(id: number) {
    const product = await this.findOne(id);

    if (product.stock > 0) {
      throw new BadRequestException(
        'No se puede eliminar un producto con stock mayor a cero.',
      );
    }

    await this.repo.remove(product);
    return { message: 'Producto eliminado.' };
  }

  async search(dto: SearchProductsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const sortBy = dto.sortBy ?? 'id';
    const order = dto.order ?? 'ASC';
    const filters = dto.filters ?? {};

    const qb = this.repo.createQueryBuilder('p');

    if (filters.id !== undefined) {
      qb.andWhere('p.id = :id', { id: filters.id });
    }
    if (filters.nombre) {
      qb.andWhere('LOWER(p.nombre) LIKE :nombre', {
        nombre: `%${filters.nombre.toLowerCase()}%`,
      });
    }
    if (filters.descripcion) {
      qb.andWhere('LOWER(p.descripcion) LIKE :descripcion', {
        descripcion: `%${filters.descripcion.toLowerCase()}%`,
      });
    }
    if (filters.sku) {
      qb.andWhere('p.sku = :sku', { sku: filters.sku });
    }

    qb.orderBy(`p.${sortBy}`, order as 'ASC' | 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, totalItems] = await qb.getManyAndCount();
    const totalPages = Math.ceil(totalItems / limit) || 1;

    return {
      data,
      currentPage: page,
      totalPages,
      totalItems,
    };
  }
}
